const COLORS = ["#1D46F2", "#FF6A4D", "#FFC83D", "#9CC8FF", "#0A1230"];

/** Fourteen numbered blocks above the right of withdrawal. */
export default function FourteenDays({ label }: { label: string }) {
  return (
    <div role="img" aria-label={label} className="mb-4 mt-6 grid grid-cols-[repeat(14,minmax(0,1fr))] gap-1 max-md:grid-cols-7">
      {Array.from({ length: 14 }, (_, index) => (
        <span key={index} className={`flex h-[clamp(44px,5vw,72px)] items-end p-2 font-bold ${index % 5 === 0 || index % 5 === 4 ? "text-white" : "text-navy"}`} style={{ background: index % 5 === 4 ? "var(--block-navy)" : COLORS[index % 5] }}>{index + 1}</span>
      ))}
    </div>
  );
}
