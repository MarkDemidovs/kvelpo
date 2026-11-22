import "server-only";
import { createHash } from "node:crypto";

/**
 * Salted one-way hash of the caller's IP, used only to rate-limit signed-out
 * senders (support messages, reports). The raw IP is never stored.
 */
export function hashIp(req: Request): string | null {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? req.headers.get("x-real-ip");
  if (!ip) return null;
  return createHash("sha256")
    .update(`${process.env.CLERK_SECRET_KEY ?? "kvelpo"}:${ip}`)
    .digest("hex");
}
