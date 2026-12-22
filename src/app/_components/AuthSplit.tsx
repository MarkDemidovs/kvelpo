import type { ReactNode } from "react";
import Stripes from "./Stripes";

/** The two halves of the sign-in and sign-up pages: Clerk's form, and a team with one stripe left. */
export default function AuthSplit({ title, children }: { title: string; children: ReactNode }) {
  return (
    <main className="flex min-h-[860px] flex-wrap max-md:min-h-0">
      <div className="min-w-0 flex-[1_1_400px] pt-[var(--nav-h)]" data-nav="split">
        <div className="mx-auto box-content max-w-[440px] px-[18px] pb-20 pt-14 max-md:pt-6">
          <h1 className="h1 mb-7 !text-[clamp(42px,4.6vw,64px)]">{title}</h1>
          {children}
        </div>
      </div>
      <div className="relative min-w-0 flex-[1_1_480px] bg-blue max-md:hidden">
        <div className="absolute inset-0">
          <Stripes route="swoop" lanes="-W,C,Y,S" background="Blue" height="100%" label="A team with one stripe left for you" />
        </div>
      </div>
    </main>
  );
}
