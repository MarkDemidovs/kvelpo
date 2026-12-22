import { SignUp } from "@clerk/nextjs";
import Link from "next/link";
import AuthSplit from "~/app/_components/AuthSplit";
import { clerkPageLook } from "~/lib/clerkLook";

export default function SignUpPage() {
  return (
    <AuthSplit title="Join in.">
      <SignUp appearance={clerkPageLook} />
      <p className="small mt-6">
        By creating an account you agree to our <Link href="/terms" className="link-inline">Terms of Service</Link> and{" "}
        <Link href="/privacy" className="link-inline">Privacy Policy</Link>. You&apos;ll be asked to confirm this once after signing up.
      </p>
    </AuthSplit>
  );
}
