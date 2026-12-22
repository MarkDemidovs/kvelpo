"use client";

import { useAuth } from "@clerk/nextjs";
import ProjectBuilder from "~/app/_components/ProjectBuilder";
import SignInRequired from "~/app/_components/SignInRequired";

export default function NewProjectPage() {
  const { isLoaded, isSignedIn } = useAuth();
  if (isLoaded && !isSignedIn) {
    return <SignInRequired title="Sign in to post a project" message="It's free for your first two projects. You choose who joins." />;
  }
  return <ProjectBuilder />;
}
