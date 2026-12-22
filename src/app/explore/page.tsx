import type { Metadata } from "next";
import { Suspense } from "react";
import Explore from "~/app/_components/Explore";

export const metadata: Metadata = {
  title: "Explore projects",
  description: "Projects that are looking for people. Find an open spot that fits what you're good at, and apply.",
  alternates: { canonical: "/explore" },
};

export default function ExplorePage() {
  return (
    <Suspense>
      <Explore />
    </Suspense>
  );
}
