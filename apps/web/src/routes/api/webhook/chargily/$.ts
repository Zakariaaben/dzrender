import { createFileRoute } from '@tanstack/react-router'
import { verifySignature } from "@chargily/chargily-pay"
import { db, schema, eq, sql, and } from "@dzrender/db"
import { checkoutMetadataSchema, type CheckoutMetadata } from "@dzrender/schemas"
import { getPackById, getChargilyApiKey } from "@dzrender/config"
import { tryCatch } from "@dzrender/common"

// Chargily Webhook Types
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
  metadata: CheckoutMetadata | null; // Type-safe metadata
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

export const Route = createFileRoute('/api/webhook/chargily/$')({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const signature = request.headers.get('signature');

        if (!signature) {
          return new Response('Missing signature', { status: 400 });
        }

        const rawBody = await request.text();
        const payload = Buffer.from(rawBody, 'utf-8');

        let apiKey: string;
        const [apiKeyError, key] = tryCatch(() => getChargilyApiKey());
        if (apiKeyError || !key) {
          console.error('[Webhook] API key not configured');
          return new Response('Server configuration error', { status: 500 });
        }
        apiKey = key;

        const [verifyError, isValid] = tryCatch(() => verifySignature(payload, signature, apiKey));
        if (verifyError || !isValid) {
          return new Response('Invalid signature', { status: 401 });
        }

        const event = JSON.parse(rawBody) as ChargilyWebhookEvent;

        if (!event.data.metadata) {
          return new Response('Missing metadata', { status: 400 });
        }

        const validationResult = checkoutMetadataSchema.safeParse(event.data.metadata);

        if (!validationResult.success) {
          return new Response('Invalid metadata', { status: 400 });
        }

        const metadata = validationResult.data;

        const pack = getPackById(metadata.packId);
        if (!pack || pack.credits !== metadata.credits) {
          console.error('[Webhook] Pack mismatch', { packId: metadata.packId, eventId: event.id });
          return new Response('Invalid pack data', { status: 400 });
        }

        const expectedAmount = metadata.priceDzd;
        const actualAmount = event.data.amount_without_discount ?? event.data.amount;
        if (actualAmount !== expectedAmount) {
          console.error('[Webhook] Amount mismatch', { expected: expectedAmount, actual: actualAmount, eventId: event.id });
          return new Response('Amount mismatch', { status: 400 });
        }

        switch (event.type) {
          case 'checkout.paid': {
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
              })
            );
            
            if (error) {
              console.error('[Webhook] Payment processing failed', { eventId: event.id, userId: metadata.userId, error });
              return new Response('Internal server error', { status: 500 });
            }
            break;
          }

          case 'checkout.failed': {
            const [error] = await tryCatch(
              db.insert(schema.transaction).values({
                userId: metadata.userId,
                amount: metadata.credits,
                type: 'PURCHASE',
                status: 'FAILED',
                referenceId: event.data.id,
              })
            );
            if (error) {
              console.error('[Webhook] Failed to record failed transaction', { eventId: event.id, error });
            }
            break;
          }

          case 'checkout.expired': {
            const [error] = await tryCatch(
              db.insert(schema.transaction).values({
                userId: metadata.userId,
                amount: metadata.credits,
                type: 'PURCHASE',
                status: 'EXPIRED',
                referenceId: event.data.id,
              })
            );
            if (error) {
              console.error('[Webhook] Failed to record expired transaction', { eventId: event.id, error });
            }
            break;
          }

          case 'checkout.canceled': {
            const [error] = await tryCatch(
              db.insert(schema.transaction).values({
                userId: metadata.userId,
                amount: metadata.credits,
                type: 'PURCHASE',
                status: 'CANCELED',
                referenceId: event.data.id,
              })
            );
            if (error) {
              console.error('[Webhook] Failed to record canceled transaction', { eventId: event.id, error });
            }
            break;
          }
        }

        return new Response('OK', { status: 200 });
      }
    }
  }
});


