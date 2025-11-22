import { createFileRoute } from '@tanstack/react-router'
import { verifySignature } from "@chargily/chargily-pay"
import { db, schema, eq, sql } from "@dzrender/db"
import { checkoutMetadataSchema, type CheckoutMetadata } from "@dzrender/api/constants/packs"

const mode = process.env.CHARGILY_MODE === "live" ? "live" : "test";
const API_KEY = mode === "live" ? process.env.CHARGILY_API_KEY_LIVE || "" : process.env.CHARGILY_API_KEY_TEST || "";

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
          console.log('Missing signature header');
          return new Response('Missing signature', { status: 400 });
        }

        const rawBody = await request.text();
        const payload = Buffer.from(rawBody, 'utf-8');

        try {
          if (!verifySignature(payload, signature, API_KEY)) {
            console.log('Invalid signature');
            return new Response('Invalid signature', { status: 401 });
          }
        } catch (error) {
          console.log('Error verifying signature:', error);
          return new Response('Invalid signature', { status: 401 });
        }

        const event = JSON.parse(rawBody) as ChargilyWebhookEvent;
        console.log('Received Chargily webhook event:', event);

        // Validate metadata with type safety for all events
        if (!event.data.metadata) {
          console.error('Missing metadata in webhook event');
          return new Response('Missing metadata', { status: 400 });
        }

        const validationResult = checkoutMetadataSchema.safeParse(event.data.metadata);

        if (!validationResult.success) {
          console.error('Invalid metadata:', validationResult.error);
          return new Response('Invalid metadata', { status: 400 });
        }

        const metadata = validationResult.data;

        // Handle different event types
        switch (event.type) {
          case 'checkout.paid': {
            try {
              // Update user credits and create transaction in a single database transaction
              await db.transaction(async (tx) => {
                // Add credits to user
                await tx
                  .update(schema.user)
                  .set({
                    credits: sql`${schema.user.credits} + ${metadata.credits}`,
                  })
                  .where(eq(schema.user.id, metadata.userId));

                // Create transaction record with SUCCESS status
                await tx.insert(schema.transaction).values({
                  userId: metadata.userId,
                  amount: metadata.credits,
                  type: 'PURCHASE',
                  status: 'SUCCESS',
                  referenceId: event.data.id, // Chargily checkout ID
                });
              });

              console.log(`Successfully credited ${metadata.credits} credits to user ${metadata.userId}`);
            } catch (error) {
              console.error('Error processing payment:', error);
              return new Response('Internal server error', { status: 500 });
            }
            break;
          }

          case 'checkout.failed': {
            console.log(`Payment failed for checkout ${event.data.id}`);
            try {

              // Record failed transaction
              await db.insert(schema.transaction).values({
                userId: metadata.userId,
                amount: metadata.credits,
                type: 'PURCHASE',
                status: 'FAILED',
                referenceId: event.data.id,
              });
              console.log(`Recorded failed transaction for user ${metadata.userId}`);
            } catch (error) {
              console.error('Error recording failed transaction:', error);
            }
            break;
          }

          case 'checkout.expired': {
            console.log(`Checkout expired: ${event.data.id}`);
            try {
              // Record expired transaction
              await db.insert(schema.transaction).values({
                userId: metadata.userId,
                amount: metadata.credits,
                type: 'PURCHASE',
                status: 'EXPIRED',
                referenceId: event.data.id,
              });
              console.log(`Recorded expired transaction for user ${metadata.userId}`);
            } catch (error) {
              console.error('Error recording expired transaction:', error);
            }
            break;
          }

          case 'checkout.canceled': {
            console.log(`Checkout canceled: ${event.data.id}`);
            try {
              // Record canceled transaction
              await db.insert(schema.transaction).values({
                userId: metadata.userId,
                amount: metadata.credits,
                type: 'PURCHASE',
                status: 'CANCELED',
                referenceId: event.data.id,
              });
              console.log(`Recorded canceled transaction for user ${metadata.userId}`);
            } catch (error) {
              console.error('Error recording canceled transaction:', error);
            }
            break;
          }
        }

        return new Response('OK', { status: 200 });
      }
    }
  }
});


