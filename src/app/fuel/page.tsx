import type { Metadata } from "next";
import Link from "next/link";
import Stripes from "~/app/_components/Stripes";

export const metadata: Metadata = {
  title: "Fuel",
  description: "Fuel will let people give money to projects on kvelpo. It isn't open yet.",
  robots: { index: false },
};

/** Donations aren't built yet. This page only says so. */
export default function FuelPage() {
  return (
    <main>
      <section data-nav="white" className="on-blue overflow-hidden">
        <div className="wrap !pt-11">
          <h1 className="h1 max-w-[900px]">Help an idea go further.</h1>
          <p className="mb-7 mt-5 max-w-[580px] text-[21px] leading-[1.45]">Soon you&apos;ll be able to give a little money to a project you want to see happen. Fuel isn&apos;t open yet, so nobody can give or collect money here today.</p>
          <div className="flex flex-wrap gap-3">
            <Link href="/explore" className="btn btn-white">Explore projects</Link>
            <Link href="/new" className="btn btn-glass">Post a project</Link>
          </div>
        </div>
        <div className="mt-10"><Stripes route="wide" lanes="W,C,-Y,-S" background="Blue" height="clamp(250px, 33vw, 520px)" label="Two filled stripes and two empty ones" /></div>
      </section>
    </main>
  );
}
