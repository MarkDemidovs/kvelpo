"use server";

import { auth } from "@clerk/nextjs/server";
import { eq } from "drizzle-orm";
import { db } from "~/server/db";
import { profiles, userConsent } from "~/server/db/schema";
import { PRIVACY_VERSION, TERMS_VERSION } from "~/lib/legal";

/**
 * Records that the signed-in user accepted the current Terms and Privacy Policy
 * and confirmed their age: 16 or older is required, 18 or older is optional.
 * People who say they are under 18 get "Browse privately" switched on the first
 * time they answer (they can change it afterwards).
 */
export async function acceptTermsAction(input: { age16: boolean; adult: boolean }): Promise<void> {
  const { userId } = await auth();
  if (!userId) {
    throw new Error("Unauthorized");
  }
  if (input.age16 !== true) {
    throw new Error("You must be 16 or older to use kvelpo");
  }
  const adult = input.adult === true;

  const previous = await db
    .select({ ageConfirmedAt: userConsent.ageConfirmedAt })
    .from(userConsent)
    .where(eq(userConsent.userId, userId))
    .then((rows) => rows[0]);

  const acceptedAt = new Date();
  await db
    .insert(userConsent)
    .values({ userId, termsVersion: TERMS_VERSION, privacyVersion: PRIVACY_VERSION, acceptedAt, ageConfirmedAt: acceptedAt, isAdult: adult })
    .onConflictDoUpdate({
      target: userConsent.userId,
      set: { termsVersion: TERMS_VERSION, privacyVersion: PRIVACY_VERSION, acceptedAt, ageConfirmedAt: acceptedAt, isAdult: adult },
    });

  if (!adult && !previous?.ageConfirmedAt) {
    await db
      .insert(profiles)
      .values({ clerkUserId: userId, browsePrivately: true })
      .onConflictDoUpdate({ target: profiles.clerkUserId, set: { browsePrivately: true } });
  }
}
