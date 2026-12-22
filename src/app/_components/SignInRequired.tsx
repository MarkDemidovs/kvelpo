"use client";

import { useAuth, useClerk } from "@clerk/nextjs";
import { useEffect, useRef } from "react";

interface SignInRequiredProps {
  title: string;
  message: string;
}

// Shown in place of a members-only page. Pops the Clerk sign-in modal once
// Clerk has loaded, and keeps a button so the modal can be reopened if closed.
export default function SignInRequired({ title, message }: SignInRequiredProps) {
  const { isLoaded, isSignedIn } = useAuth();
  const { openSignIn } = useClerk();
  const hasPrompted = useRef(false);

  useEffect(() => {
    if (!isLoaded || isSignedIn || hasPrompted.current) return;
    hasPrompted.current = true;
    openSignIn({ forceRedirectUrl: window.location.href });
  }, [isLoaded, isSignedIn, openSignIn]);

  return (
    <main className="wrap pb-28 pt-11">
      <h1 className="h1 max-w-[900px]">{title}</h1>
      <p className="lead-lg mt-5 max-w-[560px]">{message}</p>
      <button type="button" onClick={() => openSignIn({ forceRedirectUrl: window.location.href })} className="btn btn-blue btn-lg mt-7">
        Sign in
      </button>
    </main>
  );
}
