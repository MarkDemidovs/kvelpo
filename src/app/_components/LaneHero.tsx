import Stripes from "./Stripes";
import { laneTextCss, type StripeBackground } from "~/lib/cover";
import { laneSize, laneTop, ROUTES, type Lane } from "~/lib/stripes";

export interface HeroLane extends Lane {
  text: string;
  /** Makes the lane a button. */
  onClick?: () => void;
  pressed?: boolean;
}

/** Below this height a lane can't hold readable text, so the lanes go without labels. */
const MIN_LABEL_STEP = 22;

function Labels({ route, lanes, background, size }: { route: "hero" | "herop" | "proj"; lanes: HeroLane[]; background: StripeBackground; size: number }) {
  const { step, width } = laneSize(route, lanes.length);
  if (step < MIN_LABEL_STEP) return null;
  const fontSize = Math.max(16, Math.min(size, Math.round(step * 0.62)));
  return lanes.map((lane, index) => {
    const style = { top: laneTop(route, index, lanes.length), height: width, color: laneTextCss(lane, background), fontSize };
    return lane.onClick ? (
      <button key={index} type="button" className="lane-label" style={style} onClick={lane.onClick} aria-pressed={lane.pressed}>
        {lane.text}
      </button>
    ) : (
      <span key={index} className="lane-label" style={style}>{lane.text}</span>
    );
  });
}

/**
 * The big stripes at the top of a page, with a name or a role on each lane.
 * On wide screens they lie behind the page's heading, so the parent must be
 * `relative overflow-hidden` and leave `LANES_SPACE` free under its text. On
 * phones they are a block of their own.
 */
export default function LaneHero({ route, lanes, background, label, play }: { route: "hero" | "proj"; lanes: HeroLane[]; background: StripeBackground; label: string; play?: boolean }) {
  const height = ROUTES[route].vb[1];
  return (
    <>
      <div className="hero-lanes pointer-events-none absolute bottom-0 max-md:hidden" style={{ height, width: ROUTES[route].vb[0] }}>
        <Stripes route={route} lanes={lanes} background={background} label={label} play={play} fixed />
        <Labels route={route} lanes={lanes} background={background} size={22} />
      </div>
      <div className="relative mt-3 h-[380px] overflow-hidden md:hidden">
        <Stripes route="herop" lanes={lanes} background={background} label={label} play={play} fixed className="absolute right-0 top-0" />
        <Labels route="herop" lanes={lanes} background={background} size={17} />
      </div>
    </>
  );
}
