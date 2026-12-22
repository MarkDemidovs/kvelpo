"use client";

import { useAuth } from "@clerk/nextjs";
import { Suspense } from "react";
import Explore from "./Explore";
import Landing from "./landing/Landing";

export default function HomeSwitch() {
  const { isSignedIn } = useAuth();
  if (!isSignedIn) return <Landing />;
  return (
    <Suspense>
      <Explore />
    </Suspense>
  );
}
