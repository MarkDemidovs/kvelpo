/**
 * Small "Pro" label shown next to Pro members' names. It only means the person
 * has a Pro subscription. It is not an identity check.
 */
export default function ProBadge() {
  return (
    <span title="Pro member (a paid plan; this does not mean kvelpo has verified who they are)" className="badge shrink-0 tracking-normal [font-stretch:100%]">
      Pro
    </span>
  );
}
