import type { CSSProperties } from "react";
import { backgroundCss, laneCss, type StripeBackground } from "~/lib/cover";
import { laneSize, lanePath, parseLanes, ROUTES, type Lane, type RouteName } from "~/lib/stripes";

interface StripesProps {
  route: RouteName;
  /** Either lanes or the short form: "Y,W,-S". */
  lanes: Lane[] | string;
  background: StripeBackground;
  height?: string;
  label?: string;
  /** Skip the drawing-in animation. */
  still?: boolean;
  /** Draw the whole picture once, line by line. Turn it off again when that is done (see DRAW_MS). */
  play?: boolean;
  /** Widest a lane may get. */
  maxWidth?: number;
  fit?: string;
  /** Draw at the route's own size (no scaling), so labels placed on the lanes line up. */
  fixed?: boolean;
  className?: string;
  style?: CSSProperties;
}

/** How long `play` takes at most: 900ms a line, the last one starting 400ms in. */
export const DRAW_MS = 1300;

/** The team as stripes: one lane per person, outlined when the spot is still open. */
export default function Stripes({ route, lanes, background, height = "auto", label, still = false, play = false, maxWidth, fit = "xMidYMid slice", fixed = false, className = "", style }: StripesProps) {
  const list = typeof lanes === "string" ? parseLanes(lanes) : lanes;
  const [vbWidth, vbHeight] = ROUTES[route].vb as [number, number];
  const { step, width, line } = laneSize(route, list.length, maxWidth);
  const bg = backgroundCss(background);

  return (
    <svg
      viewBox={`0 0 ${vbWidth} ${vbHeight}`}
      preserveAspectRatio={fixed ? undefined : fit}
      width={fixed ? vbWidth : undefined}
      height={fixed ? vbHeight : undefined}
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      className={className}
      style={{ display: "block", ...(fixed ? { overflow: "visible", maxWidth: "none" } : { width: "100%", height, background: bg }), ...style }}
    >
      {list.map((lane, index) => {
        const d = lanePath(route, (index - (list.length - 1) / 2) * step);
        const stroke = laneCss(lane.color, background);
        const draw = play ? "lane-draw" : "";
        const drawn = play ? { pathLength: 1, strokeDasharray: "1" } : {};
        const animationDelay = play ? `${Math.round(Math.min(60, 400 / list.length) * index)}ms` : undefined;
        return (
          <g key={index}>
            <path className={`lane ${draw}`} d={d} fill="none" strokeWidth={lane.open ? width - line * 0.4 : width} {...drawn} style={{ stroke, animationDelay }} />
            {/* The background colour on top leaves an outline. A lane that fills keeps it until it is drawn. */}
            <path className={`lane lane-inner ${draw} ${lane.open || still ? "" : "lane-kept"}`} d={d} fill="none" strokeWidth={width > 3 ? width - line * 2.4 : 0} strokeOpacity={lane.open ? 1 : 0} {...drawn} style={{ stroke: width > 3 ? bg : "none", animationDelay }} />
            {!lane.open && !still && !play ? (
              <path className="lane lane-run" d={d} fill="none" strokeWidth={width} style={{ stroke }} pathLength={1} strokeDasharray="1" />
            ) : null}
          </g>
        );
      })}
    </svg>
  );
}

/** The small stack of bars that stands for a team in lists (inbox, messages). */
export function StripeStack({ lanes, background = "White", size = 9, width = 48 }: { lanes: Lane[]; background?: StripeBackground; size?: number; width?: number }) {
  return (
    <span aria-hidden="true" className="grid shrink-0 gap-1" style={{ width }}>
      {lanes.slice(0, 5).map((lane, index) => {
        const color = laneCss(lane.color, background);
        return <span key={index} className="block" style={{ height: size, boxSizing: "border-box", ...(lane.open ? { border: `2px solid ${color}` } : { background: color }) }} />;
      })}
    </span>
  );
}
