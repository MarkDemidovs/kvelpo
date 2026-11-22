/**
 * Small "Pro" pill shown next to Pro members' names. It only means the person
 * has a Pro subscription. It is not an identity check.
 */
export default function ProBadge() {
  return (
    <span
      title="Pro member (a paid plan; this does not mean kvelpo has verified who they are)"
      className="inline-flex shrink-0 items-center rounded-full bg-accent-blue/12 px-1.5 py-0.5 text-[10px] font-bold uppercase leading-none tracking-wide text-accent-blue"
    >
      Pro
    </span>
  );
}
