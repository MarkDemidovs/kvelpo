import "server-only";
import type Stripe from "stripe";
import { eq } from "drizzle-orm";
import { db } from "~/server/db";
import { profiles, withdrawals } from "~/server/db/schema";
import { getStripe, syncMembershipFromSubscription } from "~/server/stripe";

/** Consumers can withdraw from a distance contract within this many days of concluding it. */
export const WITHDRAWAL_DAYS = 14;

const DAY_MS = 24 * 60 * 60 * 1000;
const LIVE_STATUSES = new Set<Stripe.Subscription.Status>(["active", "trialing", "past_due"]);

export type WithdrawalCheck =
  | { state: "no_subscription" }
  | { state: "expired"; deadline: Date }
  | { state: "support_needed" }
  | {
      state: "eligible";
      deadline: Date;
      subscriptionId: string;
      currency: string;
      amountPaid: number;
      refundAmount: number;
      paymentIntentId: string | null;
    };

/**
 * Works out whether the signed-in user can withdraw from their Pro subscription
 * and how much of their payment is unused. The contract starts when the
 * subscription started; the refund is the unused share of what was paid for the
 * current period, so the customer pays only for the time Pro was available.
 *
 * Anything out of the ordinary (more than one paid invoice, for example after a
 * billing-period switch) is handed to support instead of guessing.
 */
export async function checkWithdrawal(userId: string, now: Date = new Date()): Promise<WithdrawalCheck> {
  const profile = await db
    .select({ stripeSubscriptionId: profiles.stripeSubscriptionId })
    .from(profiles)
    .where(eq(profiles.clerkUserId, userId))
    .then((rows) => rows[0]);

  if (!profile?.stripeSubscriptionId) return { state: "no_subscription" };

  const stripe = getStripe();
  const subscription = await stripe.subscriptions.retrieve(profile.stripeSubscriptionId);
  if (!LIVE_STATUSES.has(subscription.status)) return { state: "no_subscription" };

  const deadline = new Date(subscription.start_date * 1000 + WITHDRAWAL_DAYS * DAY_MS);
  if (now.getTime() > deadline.getTime()) return { state: "expired", deadline };

  const invoices = await stripe.invoices.list({ subscription: subscription.id, status: "paid", limit: 10 });
  const paidInvoices = invoices.data.filter((invoice) => invoice.amount_paid > 0);
  if (paidInvoices.length > 1) return { state: "support_needed" };

  const invoice = paidInvoices[0];
  const item = subscription.items.data[0];
  if (!invoice || !item) {
    // Nothing was paid (for example a 100% coupon): the withdrawal just ends Pro.
    return {
      state: "eligible",
      deadline,
      subscriptionId: subscription.id,
      currency: subscription.currency,
      amountPaid: 0,
      refundAmount: 0,
      paymentIntentId: null,
    };
  }

  const payments = await stripe.invoicePayments.list({ invoice: invoice.id, limit: 5 });
  const paymentIntentRef = payments.data.find((payment) => payment.payment.type === "payment_intent")?.payment.payment_intent;
  const paymentIntentId = typeof paymentIntentRef === "string" ? paymentIntentRef : (paymentIntentRef?.id ?? null);

  let alreadyRefunded = 0;
  if (paymentIntentId) {
    const refunds = await stripe.refunds.list({ payment_intent: paymentIntentId, limit: 100 });
    alreadyRefunded = refunds.data.reduce((sum, refund) => sum + refund.amount, 0);
  }

  const periodStart = item.current_period_start * 1000;
  const periodEnd = item.current_period_end * 1000;
  const unusedShare = periodEnd > periodStart ? Math.min(1, Math.max(0, (periodEnd - now.getTime()) / (periodEnd - periodStart))) : 0;
  const refundAmount = Math.max(0, Math.min(Math.floor(invoice.amount_paid * unusedShare), invoice.amount_paid - alreadyRefunded));

  return {
    state: "eligible",
    deadline,
    subscriptionId: subscription.id,
    currency: invoice.currency,
    amountPaid: invoice.amount_paid,
    refundAmount,
    paymentIntentId,
  };
}

export type WithdrawalResult =
  | { ok: true; refunded: number; currency: string; refundFailed: boolean }
  | { ok: false; reason: "not_eligible" | "already_withdrawn" | "failed" };

/** Ends the subscription straight away and refunds the unused part. Safe to press twice. */
export async function performWithdrawal(userId: string): Promise<WithdrawalResult> {
  const check = await checkWithdrawal(userId);
  if (check.state !== "eligible") return { ok: false, reason: "not_eligible" };

  // One withdrawal per subscription: the unique index makes a second press a no-op.
  const inserted = await db
    .insert(withdrawals)
    .values({
      clerkUserId: userId,
      stripeSubscriptionId: check.subscriptionId,
      amountPaid: check.amountPaid,
      currency: check.currency,
    })
    .onConflictDoNothing({ target: withdrawals.stripeSubscriptionId })
    .returning({ id: withdrawals.id });
  const record = inserted[0];
  if (!record) return { ok: false, reason: "already_withdrawn" };

  const stripe = getStripe();

  let canceled: Stripe.Subscription;
  try {
    canceled = await stripe.subscriptions.cancel(check.subscriptionId, { invoice_now: false, prorate: false });
  } catch (error) {
    console.error(`Withdrawal: could not cancel ${check.subscriptionId}:`, error);
    await db.delete(withdrawals).where(eq(withdrawals.id, record.id));
    return { ok: false, reason: "failed" };
  }

  // Reflect the end of Pro straight away rather than waiting for the webhook.
  await syncMembershipFromSubscription(canceled, userId).catch((error) => {
    console.error("Withdrawal: membership sync failed (the webhook will retry it):", error);
  });

  if (check.refundAmount <= 0 || !check.paymentIntentId) {
    await db.update(withdrawals).set({ status: "completed" }).where(eq(withdrawals.id, record.id));
    return { ok: true, refunded: 0, currency: check.currency, refundFailed: false };
  }

  try {
    const refund = await stripe.refunds.create(
      {
        payment_intent: check.paymentIntentId,
        amount: check.refundAmount,
        reason: "requested_by_customer",
        metadata: { type: "withdrawal", userId, subscriptionId: check.subscriptionId },
      },
      { idempotencyKey: `withdrawal_${check.subscriptionId}` },
    );
    await db
      .update(withdrawals)
      .set({ status: "completed", stripeRefundId: refund.id, amountRefunded: check.refundAmount })
      .where(eq(withdrawals.id, record.id));
    return { ok: true, refunded: check.refundAmount, currency: check.currency, refundFailed: false };
  } catch (error) {
    // Pro has ended but the money did not go back: flagged so it can be refunded by hand.
    console.error(`Withdrawal: refund failed for ${check.subscriptionId}:`, error);
    await db.update(withdrawals).set({ status: "refund_failed" }).where(eq(withdrawals.id, record.id));
    return { ok: true, refunded: 0, currency: check.currency, refundFailed: true };
  }
}
