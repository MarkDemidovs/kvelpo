"use client";

import { useAuth, useClerk } from "@clerk/nextjs";
import Link from "next/link";
import { useEffect, useState } from "react";
import { deleteAccountAction } from "~/app/actions/delete-account";
import SignInRequired from "~/app/_components/SignInRequired";
import Stripes from "~/app/_components/Stripes";
import ThemeToggle from "~/app/_components/ThemeToggle";
import { LanguageChips } from "~/app/_components/LanguageSwitch";
import ExperienceSection from "~/app/profile/ExperienceSection";
import ProfileForm, { type ProfileData } from "~/app/profile/ProfileForm";
import { COMPANY } from "~/lib/company";

const rowClass = "row flex flex-wrap items-center justify-between gap-x-6 gap-y-3";

export default function SettingsPage() {
  const { isLoaded, isSignedIn, userId } = useAuth();
  const { openUserProfile } = useClerk();
  const [profile, setProfile] = useState<ProfileData | null>(null);
  const [loadError, setLoadError] = useState(false);
  const [browsePrivately, setBrowsePrivately] = useState(false);
  const [privacyError, setPrivacyError] = useState(false);
  const [typed, setTyped] = useState("");
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState(false);

  useEffect(() => {
    if (!isSignedIn) return;
    const controller = new AbortController();
    fetch("/api/profile", { signal: controller.signal })
      .then((res) => (res.ok ? (res.json() as Promise<ProfileData>) : Promise.reject(new Error(String(res.status)))))
      .then((data) => {
        setProfile(data);
        setBrowsePrivately(Boolean(data.browsePrivately));
      })
      .catch((error: unknown) => {
        if (!(error instanceof Error && error.name === "AbortError")) setLoadError(true);
      });
    return () => controller.abort();
  }, [isSignedIn]);

  if (isLoaded && !isSignedIn) {
    return <SignInRequired title="Sign in to open settings" message="Your profile, privacy and account are in there." />;
  }

  const togglePrivateBrowsing = async () => {
    const next = !browsePrivately;
    setBrowsePrivately(next);
    setPrivacyError(false);
    const res = await fetch("/api/profile", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ browsePrivately: next }),
    }).catch(() => null);
    if (!res?.ok) {
      setBrowsePrivately(!next);
      setPrivacyError(true);
    }
  };

  const deleteAccount = async () => {
    setDeleting(true);
    setDeleteError(false);
    try {
      await deleteAccountAction();
    } catch (error) {
      // redirect() after a successful delete also arrives here.
      if (error instanceof Error && error.message.includes("NEXT_REDIRECT")) throw error;
      setDeleteError(true);
      setDeleting(false);
    }
  };

  return (
    <main className="wrap wrap-narrow pb-28 pt-11">
      <h1 className="h1">Settings</h1>

      <section className="mt-11">
        <div className="flex flex-wrap items-center justify-between gap-x-8">
          <h2 className="h2-sm">Your profile</h2>
          {userId ? <Link href={`/profile/${userId}`} className="link">See your profile</Link> : null}
        </div>
        {profile ? <ProfileForm profile={profile} /> : loadError ? (
          <p role="alert" className="alert mt-5">Your profile couldn&apos;t be loaded. Please reload the page.</p>
        ) : (
          <div className="mt-5 h-[420px] animate-pulse rounded-xl bg-dark-tertiary" aria-busy="true" />
        )}
      </section>

      <ExperienceSection />

      <section className="mt-20">
        <h2 className="h2-sm">Privacy</h2>
        <div className="mt-3.5">
          <Stripes route="wide" lanes={`C,${browsePrivately ? "-" : ""}B,Y,S`} background="White" height="clamp(150px, 22vw, 316px)" label="Your stripe among the people looking around" />
        </div>
        <div className="row flex items-center justify-between gap-6">
          <span className="min-w-0">
            <strong id="private-label" className="block text-[20px]">Browse privately</strong>
            <span className="mt-[3px] block text-[17px] text-fg-secondary">Your line goes empty. Owners of projects you open won&apos;t see your name, only your top skill, and teammates won&apos;t see when you are online.</span>
          </span>
          <button type="button" role="switch" aria-checked={browsePrivately} aria-labelledby="private-label" disabled={!profile} onClick={() => void togglePrivateBrowsing()} className="switch" />
        </div>
        {privacyError ? <p role="alert" className="alert mt-3">That wasn&apos;t saved. Please try again.</p> : null}
      </section>

      <section className="mt-20">
        <h2 className="h2-sm">Looks</h2>
        <div className={rowClass}>
          <span><strong className="block text-[20px]">Theme</strong><span className="text-[17px] text-fg-secondary">Stays on this device.</span></span>
          <ThemeToggle />
        </div>
        <div className={rowClass}>
          <span><strong className="block text-[20px]">Language</strong><span className="text-[17px] text-fg-secondary">For membership, payments and legal pages.</span></span>
          <LanguageChips />
        </div>
      </section>

      <section className="mt-20">
        <h2 className="h2-sm">Account</h2>
        <div className={rowClass}>
          <span className="flex-[1_1_260px]"><strong className="block text-[20px]">Email and sign-in</strong><span className="text-[17px] text-fg-secondary">Change your email, password or connected accounts.</span></span>
          <button type="button" onClick={() => openUserProfile()} className="link">Manage sign-in</button>
        </div>
        <div className={rowClass}>
          <span className="flex-[1_1_260px]"><strong className="block text-[20px]">Membership</strong><span className="text-[17px] text-fg-secondary">{profile ? `You are on ${profile.membership === "free" ? "Free" : "Pro"}.` : "Free or Pro."}</span></span>
          <Link href="/profile/subscription" className="link">See plans</Link>
        </div>
        <div className={rowClass}>
          <span className="flex-[1_1_260px]"><strong className="block text-[20px]">A copy of your data</strong><span className="text-[17px] text-fg-secondary">Write to {COMPANY.privacyEmail} and we send it to you.</span></span>
          <Link href="/consent" className="link">Your data rights</Link>
        </div>
      </section>

      <section className="panel-danger mt-20">
        <h2 className="h4">Delete your account</h2>
        <p className="mb-[22px] mt-2.5 max-w-[62ch] text-[19px]">Your profile and projects are erased at once, and any subscription is cancelled. There is no waiting period and we can&apos;t bring them back. Some activity in other people&apos;s projects is kept, without your name.</p>
        {deleteError ? <p role="alert" className="mb-4 font-bold">Your account couldn&apos;t be deleted. Please try again, or write to {COMPANY.privacyEmail}.</p> : null}
        <label htmlFor="delete-account" className="field-label">Type delete to confirm</label>
        <div className="flex flex-wrap items-center gap-x-3.5 gap-y-3">
          <input id="delete-account" value={typed} onChange={(event) => setTyped(event.target.value)} autoComplete="off" className="field !w-60" />
          <button type="button" disabled={typed.trim().toLowerCase() !== "delete" || deleting} onClick={() => void deleteAccount()} className="btn btn-danger !min-h-[54px]">{deleting ? "Deleting..." : "Delete account"}</button>
        </div>
      </section>
    </main>
  );
}
