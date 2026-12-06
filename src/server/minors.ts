import "server-only";
import { eq, sql } from "drizzle-orm";
import { db } from "~/server/db";
import { userConsent } from "~/server/db/schema";

/**
 * True for someone who told us at sign-up that they are 16 or 17. People who
 * haven't answered yet (they have not been through the terms gate) count as
 * adults here, because we don't know otherwise.
 */
export async function isMinor(userId: string): Promise<boolean> {
  const record = await db
    .select({ ageConfirmedAt: userConsent.ageConfirmedAt, isAdult: userConsent.isAdult })
    .from(userConsent)
    .where(eq(userConsent.userId, userId))
    .then((rows) => rows[0]);
  return Boolean(record?.ageConfirmedAt) && record?.isAdult === false;
}

/** True when both people own or are members of at least one common project. */
export async function sharesProject(first: string, second: string): Promise<boolean> {
  const result = await db.execute<{ shared: number }>(sql`
    select 1 as shared
    from "kvelpo_project" p
    where (p."clerkUserId" = ${first} or exists (select 1 from "kvelpo_project_member" m where m."projectId" = p.id and m."clerkUserId" = ${first} and m."removalKind" is distinct from 'project'))
      and (p."clerkUserId" = ${second} or exists (select 1 from "kvelpo_project_member" m where m."projectId" = p.id and m."clerkUserId" = ${second} and m."removalKind" is distinct from 'project'))
    limit 1
  `);
  return result.rows.length > 0;
}
