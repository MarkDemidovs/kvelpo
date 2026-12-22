import Link from "next/link";
import Stripes from "./_components/Stripes";

export default function NotFound() {
  return (
    <main>
      <section data-nav="ink" className="overflow-hidden bg-yellow text-navy">
        <div className="wrap !pt-10">
          <h1 className="max-w-[1000px] text-[clamp(50px,8vw,116px)] font-bold leading-[0.95] tracking-[-0.045em] [font-stretch:116%]">This line stops here.</h1>
          <p className="mb-[26px] mt-[22px] max-w-[520px] text-[22px] leading-[1.4]">The project may have been taken down, or the link has a typo.</p>
          <div className="flex flex-wrap gap-x-3.5 gap-y-3">
            <Link href="/explore" className="btn btn-navy">Explore projects</Link>
            <Link href="/" className="btn btn-white">Go home</Link>
          </div>
        </div>
        <div className="mt-11"><Stripes route="end" lanes="N,C,W,B" background="Yellow" height="clamp(250px, 33vw, 520px)" fit="xMinYMid slice" label="Four stripes that stop halfway" /></div>
      </section>
    </main>
  );
}
