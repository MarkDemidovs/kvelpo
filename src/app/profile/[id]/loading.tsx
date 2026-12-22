export default function Loading() {
  return (
    <main className="wrap pb-28 pt-11" aria-busy="true">
      <div className="h-24 w-1/2 animate-pulse rounded-lg bg-dark-tertiary" />
      <div className="mt-6 h-[440px] animate-pulse rounded-lg bg-dark-tertiary" />
    </main>
  );
}
