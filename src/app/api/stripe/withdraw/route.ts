import { auth } from "@clerk/nextjs/server";
import { checkWithdrawal, performWithdrawal } from "~/server/withdrawal";

/** What the withdraw button needs to show: whether it can be used and what would be refunded. */
export async function GET() {
  const { userId } = await auth();
  if (!userId) return Response.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const check = await checkWithdrawal(userId);
    if (check.state === "eligible") {
      return Response.json({
        state: "eligible",
        deadline: check.deadline.toISOString(),
        refundAmount: check.refundAmount,
        currency: check.currency,
      });
    }
    if (check.state === "expired") {
      return Response.json({ state: "expired", deadline: check.deadline.toISOString() });
    }
    return Response.json({ state: check.state });
  } catch (error) {
    console.error("Error checking withdrawal:", error);
    return Response.json({ error: "Internal server error" }, { status: 500 });
  }
}

/** Withdraws from the Pro subscription: ends it now and refunds the unused part. */
export async function POST() {
  const { userId } = await auth();
  if (!userId) return Response.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const result = await performWithdrawal(userId);
    if (!result.ok) {
      const status = result.reason === "failed" ? 500 : 409;
      return Response.json({ error: result.reason }, { status });
    }
    return Response.json({ ok: true, refunded: result.refunded, currency: result.currency, refundFailed: result.refundFailed });
  } catch (error) {
    console.error("Error withdrawing:", error);
    return Response.json({ error: "Internal server error" }, { status: 500 });
  }
}
