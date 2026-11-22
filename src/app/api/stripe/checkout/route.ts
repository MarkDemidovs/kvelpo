import { auth } from "@clerk/nextjs/server";
import { db } from "~/server/db";
import { profiles, projects } from "~/server/db/schema";
import { and, eq } from "drizzle-orm";
import { BOOST_OPTIONS, isBoostDays } from "~/lib/pricing";
import { PRIVACY_VERSION, TERMS_VERSION } from "~/lib/legal";
import type { Lang } from "~/lib/i18n";
import { getLang } from "~/server/lang";
import { getBoostPriceId, getStripe, getPriceMembershipMap, resolveOrigin, syncMembershipFromSubscription } from "~/server/stripe";

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });

const ACTIVE_SUBSCRIPTION_STATUSES = new Set(["active", "trialing", "past_due"]);

/** The three boxes the buyer must tick before any new purchase (see CheckoutConsents). */
const hasConfirmed = (value: unknown): boolean => {
  if (typeof value !== "object" || value === null) return false;
  const confirm = value as Record<string, unknown>;
  return confirm.terms === true && confirm.age === true && confirm.immediate === true;
};

const CONFIRM_ERROR = "Please confirm the terms, your age and the immediate start before paying.";

/** The text shown above Stripe's pay button, in the buyer's language. */
function payText(kind: "pro" | "boost", lang: Lang, origin: string, yearly: boolean): string {
  if (lang === "lv") {
    const links = `[Lietošanas noteikumiem](${origin}/lv/terms) un [Privātuma politikai](${origin}/lv/privacy)`;
    return kind === "pro"
      ? `Abonējot jūs piekrītat ${links}. Cena ietver PVN, ja tas ir piemērojams. Pro atjaunojas automātiski ${yearly ? "katru gadu" : "katru mēnesi"}, līdz jūs to atceļat: atcelt var jebkurā laikā sadaļā Dalība, Pārvaldīt norēķinus. No līguma var atteikties 14 dienu laikā ar pogu “Atteikties no līguma” sadaļā Dalība; tad mēs izbeidzam Pro un atmaksājam neizmantoto daļu.`
      : `Maksājot jūs piekrītat ${links}. Cena ietver PVN, ja tas ir piemērojams. Jūs lūdzāt sākt Boost nekavējoties un apliecinājāt, ka zaudējat tiesības atteikties no pirkuma, kad Boost ir pilnībā sniegts.`;
  }
  const links = `[Terms of Service](${origin}/terms) and [Privacy Policy](${origin}/privacy)`;
  return kind === "pro"
    ? `By subscribing you agree to the ${links}. The price includes VAT where it applies. Pro renews automatically every ${yearly ? "year" : "month"} until you cancel: cancel any time under Membership, Manage billing. You can withdraw within 14 days with the "Withdraw from contract" button on the Membership page; we then end Pro and refund the unused part.`
    : `By paying you agree to the ${links}. The price includes VAT where it applies. You asked us to start your Boost immediately and acknowledged that you lose your right of withdrawal once the Boost has been fully delivered.`;
}

export async function POST(req: Request) {
  try {
    const { userId } = await auth();
    if (!userId) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), { status: 401, headers: { "Content-Type": "application/json" } });
    }

    const body = (await req.json()) as { priceId?: string; type?: string; projectId?: unknown; days?: unknown; confirm?: unknown };
    const lang = await getLang();

    if (body.type === "boost") {
      return await createBoostCheckout(userId, body.projectId, body.days, body.confirm, lang);
    }

    const { priceId } = body;

    if (!priceId) {
      return new Response(JSON.stringify({ error: "Missing priceId" }), { status: 400, headers: { "Content-Type": "application/json" } });
    }

    const membershipMap = getPriceMembershipMap();
    const membership = membershipMap[priceId];

    if (!membership) {
      return new Response(
        JSON.stringify({ error: "Unknown or unconfigured priceId" }),
        { status: 400, headers: { "Content-Type": "application/json" } }
      );
    }

    const stripe = getStripe();
    const origin = resolveOrigin();

    const profile = await db
      .select({ stripeCustomerId: profiles.stripeCustomerId, stripeSubscriptionId: profiles.stripeSubscriptionId })
      .from(profiles)
      .where(eq(profiles.clerkUserId, userId))
      .then((rows) => rows[0]);

    // Already on a paid plan: change the existing subscription's price in place
    // instead of starting a second Checkout Session, which would leave the old
    // subscription active and double-bill the customer.
    if (profile?.stripeSubscriptionId) {
      const existing = await stripe.subscriptions.retrieve(profile.stripeSubscriptionId);
      if (ACTIVE_SUBSCRIPTION_STATUSES.has(existing.status)) {
        const item = existing.items.data[0];
        if (!item) {
          return new Response(JSON.stringify({ error: "Existing subscription has no items" }), { status: 500, headers: { "Content-Type": "application/json" } });
        }

        const updated = await stripe.subscriptions.update(profile.stripeSubscriptionId, {
          items: [{ id: item.id, price: priceId }],
          proration_behavior: "create_prorations",
        });

        await syncMembershipFromSubscription(updated, userId);

        return new Response(JSON.stringify({ updated: true }), { status: 200, headers: { "Content-Type": "application/json" } });
      }
    }

    // A new subscription needs the three tick boxes. (Changing the billing period
    // of an existing subscription, above, is not a new contract.)
    if (!hasConfirmed(body.confirm)) {
      return json({ error: CONFIRM_ERROR }, 400);
    }

    const session = await stripe.checkout.sessions.create({
      mode: "subscription",
      locale: lang === "lv" ? "lv" : "auto",
      customer: profile?.stripeCustomerId ?? undefined,
      line_items: [{ price: priceId, quantity: 1 }],
      metadata: {
        userId,
        membership,
        // Proof of what the buyer agreed to before paying.
        confirmedAt: new Date().toISOString(),
        confirmed: "terms,age18_or_parent,immediate_start",
        termsVersion: String(TERMS_VERSION),
        privacyVersion: String(PRIVACY_VERSION),
        lang,
      },
      client_reference_id: userId,
      // Shown above the pay button: the Terms, VAT, renewal, how to cancel and how to withdraw.
      custom_text: {
        submit: {
          message: payText("pro", lang, origin, priceId === process.env.NEXT_PUBLIC_STRIPE_PRICE_PRO_YEARLY),
        },
      },
      success_url: `${origin}/profile/subscription?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origin}/profile/subscription`,
    });

    return new Response(JSON.stringify({ url: session.url }), { status: 200, headers: { "Content-Type": "application/json" } });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : String(err);
    return new Response(JSON.stringify({ error: message }), { status: 500, headers: { "Content-Type": "application/json" } });
  }
}

/** One-time payment that boosts one of the caller's own projects. */
async function createBoostCheckout(userId: string, rawProjectId: unknown, rawDays: unknown, confirm: unknown, lang: Lang): Promise<Response> {
  // The Boost starts immediately, so the buyer must have ticked the waiver of the right of withdrawal.
  if (!hasConfirmed(confirm)) {
    return json({ error: CONFIRM_ERROR }, 400);
  }

  const days = rawDays === undefined ? BOOST_OPTIONS[0].days : rawDays;
  if (!isBoostDays(days)) {
    return json({ error: "Unknown Boost length" }, 400);
  }

  const projectId = typeof rawProjectId === "number" ? rawProjectId : Number(rawProjectId);
  if (!Number.isInteger(projectId)) {
    return json({ error: "Missing projectId" }, 400);
  }

  const priceId = getBoostPriceId(days);
  if (!priceId) {
    return json({ error: "Boost isn't available yet." }, 400);
  }

  // Only the owner can boost, and only a project that is visible in Explore.
  const project = await db
    .select({ id: projects.id, name: projects.name, isPublic: projects.isPublic })
    .from(projects)
    .where(and(eq(projects.id, projectId), eq(projects.clerkUserId, userId)))
    .then((rows) => rows[0]);

  if (!project) {
    return json({ error: "Project not found" }, 404);
  }
  if (!project.isPublic) {
    return json({ error: "Only public projects can be boosted." }, 400);
  }

  const profile = await db
    .select({ stripeCustomerId: profiles.stripeCustomerId })
    .from(profiles)
    .where(eq(profiles.clerkUserId, userId))
    .then((rows) => rows[0]);

  const origin = resolveOrigin();
  const session = await getStripe().checkout.sessions.create({
    mode: "payment",
    locale: lang === "lv" ? "lv" : "auto",
    customer: profile?.stripeCustomerId ?? undefined,
    line_items: [{ price: priceId, quantity: 1 }],
    metadata: {
      type: "boost",
      userId,
      projectId: String(project.id),
      days: String(days),
      // Proof of the ticked waiver of the right of withdrawal.
      confirmedAt: new Date().toISOString(),
      confirmed: "terms,age18_or_parent,boost_withdrawal_waiver",
      termsVersion: String(TERMS_VERSION),
      privacyVersion: String(PRIVACY_VERSION),
      lang,
    },
    client_reference_id: userId,
    custom_text: {
      submit: {
        message: payText("boost", lang, origin, false),
      },
    },
    success_url: `${origin}/profile/subscription?boost_session={CHECKOUT_SESSION_ID}`,
    cancel_url: `${origin}/profile/subscription`,
  });

  return json({ url: session.url });
}
