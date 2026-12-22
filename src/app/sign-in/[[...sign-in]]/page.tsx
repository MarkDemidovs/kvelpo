import { SignIn } from "@clerk/nextjs";
import AuthSplit from "~/app/_components/AuthSplit";
import { clerkPageLook } from "~/lib/clerkLook";

export default function SignInPage() {
  return (
    <AuthSplit title="Welcome back.">
      <SignIn appearance={clerkPageLook} />
    </AuthSplit>
  );
}
