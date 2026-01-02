import { createFileRoute } from '@tanstack/react-router'
import { verifySignature } from "@chargily/chargily-pay"
import { db, schema, eq, sql, and } from "@dzrender/db"
import { upsertPaymentQuery, getUserByIdQuery } from "@dzrender/db/queries"
import { checkoutMetadataSchema, type CheckoutMetadata, } from "@dzrender/schemas"
import { getPackById, getChargilyApiKey } from "@dzrender/config"
import { tryCatch } from "@dzrender/common"
import { createLogger } from "@dzrender/logger"
import { notifyNewPayment } from "@dzrender/config/telegram"

const log = createLogger("webhook:chargily")

interface ChargilyPaymentMetadata {
  fees?: number;
  paymentMethod?: string | null;
  customerId?: string;
  invoiceId?: string | null;
  livemode?: string;
}

type WebhookEventType =
  | 'checkout.paid'
  | 'checkout.failed'
  | 'checkout.expired'
  | 'checkout.canceled';

type CheckoutStatus = 'paid' | 'failed' | 'expired' | 'canceled' | 'pending';

interface ShippingAddress {
  address?: string;
  city?: string;
  state?: string;
  country?: string;
  zip_code?: string;
}

interface CheckoutData {
  id: string;
  entity: 'checkout';
  fees: number;
  amount: number;
  locale: string;
  status: CheckoutStatus;
  metadata: CheckoutMetadata | null;
  created_at: number;
  invoice_id: string | null;
  updated_at: number;
  customer_id: string;
  description: string | null;
  failure_url: string | null;
  success_url: string;
  payment_method: string | null;
  payment_link_id: string | null;
  pass_fees_to_customer: boolean | null;
  chargily_pay_fees_allocation: 'customer' | 'merchant' | null;
  shipping_address: ShippingAddress | null;
  collect_shipping_address: 0 | 1;
  discount: number | null;
  amount_without_discount: number | null;
  url: string;
}

interface ChargilyWebhookEvent {
  id: string;
  entity: 'event';
  livemode: string;
  type: WebhookEventType;
  data: CheckoutData;
  created_at: number;
  updated_at: number;
}

function mapEventTypeToPaymentStatus(eventType: WebhookEventType): "paid" | "failed" | "expired" | "canceled" {
  switch (eventType) {
    case 'checkout.paid': return 'paid';
    case 'checkout.failed': return 'failed';
    case 'checkout.expired': return 'expired';
    case 'checkout.canceled': return 'canceled';
  }
}

function buildChargilyMetadata(event: ChargilyWebhookEvent): ChargilyPaymentMetadata {
  return {
    fees: event.data.fees,
    paymentMethod: event.data.payment_method,
    customerId: event.data.customer_id,
    invoiceId: event.data.invoice_id,
    livemode: event.livemode,
  };
}

export const Route = createFileRoute('/api/webhook/chargily/$')({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const signature = request.headers.get('signature');

        if (!signature) {
          log.warn("Missing signature header")
          return new Response('Missing signature', { status: 400 });
        }

        const rawBody = await request.text();
        const payload = Buffer.from(rawBody, 'utf-8');

        let apiKey: string;
        const [apiKeyError, key] = tryCatch(() => getChargilyApiKey());
        if (apiKeyError || !key) {
          log.error("API key not configured")
          return new Response('Server configuration error', { status: 500 });
        }
        apiKey = key;

        const [verifyError, isValid] = tryCatch(() => verifySignature(payload, signature, apiKey));
        if (verifyError || !isValid) {
          log.warn("Invalid signature")
          return new Response('Invalid signature', { status: 401 });
        }

        const event = JSON.parse(rawBody) as ChargilyWebhookEvent;
        
        log.info({
          eventId: event.id,
          type: event.type,
          checkoutId: event.data.id,
          amount: event.data.amount,
          livemode: event.livemode,
        }, "Webhook event received")

        if (!event.data.metadata) {
          log.warn({ eventId: event.id }, "Missing metadata")
          return new Response('Missing metadata', { status: 400 });
        }

        const validationResult = checkoutMetadataSchema.safeParse(event.data.metadata);

        if (!validationResult.success) {
          log.warn({ eventId: event.id, errors: validationResult.error.issues }, "Invalid metadata")
          return new Response('Invalid metadata', { status: 400 });
        }

        const metadata = validationResult.data;

        const pack = getPackById(metadata.packId);
        if (!pack || pack.credits !== metadata.credits) {
          log.error({ packId: metadata.packId, eventId: event.id }, "Pack mismatch")
          return new Response('Invalid pack data', { status: 400 });
        }

        const expectedAmount = metadata.priceDzd;
        const amountWithoutDiscount = event.data.amount_without_discount;
        const hasValidDiscount = event.data.discount !== null && amountWithoutDiscount !== null && amountWithoutDiscount > 0;
        const actualAmount = hasValidDiscount ? amountWithoutDiscount : event.data.amount;

        if (actualAmount !== expectedAmount) {
          log.error({
            expected: expectedAmount,
            actual: actualAmount,
            eventId: event.id,
            amount: event.data.amount,
            amount_without_discount: event.data.amount_without_discount,
            discount: event.data.discount
          }, "Amount mismatch")
          return new Response('Amount mismatch', { status: 400 });
        }

        const discountDzd = hasValidDiscount ? (amountWithoutDiscount - event.data.amount) : 0;
        const paymentStatus = mapEventTypeToPaymentStatus(event.type);
        const chargilyMetadata = buildChargilyMetadata(event);

        const [paymentError] = await tryCatch(
          upsertPaymentQuery(db, {
            userId: metadata.userId,
            chargilyCheckoutId: event.data.id,
            packId: metadata.packId,
            credits: metadata.credits,
            amountDzd: metadata.priceDzd,
            discountDzd,
            amountPaidDzd: event.data.amount,
            status: paymentStatus,
            chargilyMetadata,
            paidAt: paymentStatus === 'paid' ? new Date() : undefined,
          })
        );

        if (paymentError) {
          log.error({ err: paymentError, eventId: event.id }, "Failed to upsert payment")
        }

        if (event.type === 'checkout.paid') {
          log.info({ eventId: event.id, userId: metadata.userId, credits: metadata.credits }, "Processing successful payment")

          const [error] = await tryCatch(
            db.transaction(async (tx) => {
              const existingTransaction = await tx.query.transaction.findFirst({
                where: and(
                  eq(schema.transaction.referenceId, event.data.id),
                  eq(schema.transaction.type, 'PURCHASE'),
                  eq(schema.transaction.status, 'SUCCESS')
                )
              });

              if (existingTransaction) {
                log.warn({ eventId: event.id, transactionId: existingTransaction.id }, "Duplicate payment webhook - already processed")
                return;
              }

              await tx
                .update(schema.user)
                .set({
                  credits: sql`${schema.user.credits} + ${metadata.credits}`,
                })
                .where(eq(schema.user.id, metadata.userId));

              await tx.insert(schema.transaction).values({
                userId: metadata.userId,
                amount: metadata.credits,
                type: 'PURCHASE',
                status: 'SUCCESS',
                referenceId: event.data.id,
              });

              log.info({ 
                userId: metadata.userId, 
                credits: metadata.credits, 
                checkoutId: event.data.id 
              }, "Credits added to user account")
            })
          );

          if (error) {
            log.error({ err: error, eventId: event.id, userId: metadata.userId }, "Payment processing failed")
            return new Response('Internal server error', { status: 500 });
          }

          const user = await getUserByIdQuery(db, metadata.userId)
          if (user) {
            notifyNewPayment({
              userName: user.name,
              userEmail: user.email,
              packName: pack.name,
              credits: metadata.credits,
              amountPaidDzd: event.data.amount,
              discountDzd,
              paymentMethod: event.data.payment_method,
            }).catch(err => log.error({ err }, "Telegram notification failed"))
          }
        } else {
          log.info({ eventId: event.id, type: event.type, userId: metadata.userId }, "Non-paid webhook event processed")
        }

        return new Response('OK', { status: 200 });
      }
    }
  }
});
