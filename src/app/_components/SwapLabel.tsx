/** Two labels in one place, for a button that says "Copied" for a moment. */
export default function SwapLabel({ on, before, after }: { on: boolean; before: string; after: string }) {
  return (
    <span className="swap">
      <span data-on={!on} aria-hidden={on}>{before}</span>
      <span data-on={on} aria-hidden={!on}>{after}</span>
    </span>
  );
}
