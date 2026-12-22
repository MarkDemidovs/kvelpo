/**
 * Kvelpo stripes: the one graphic the design is built from. Every person on a
 * project is one lane. A filled lane is someone on the team, an outlined lane
 * is an open spot. Plain functions, no framework.
 */

export type LaneColor = "W" | "B" | "C" | "Y" | "S" | "N";
export interface Lane {
  color: LaneColor;
  open: boolean;
}

type Point = [number, number];
interface Route {
  /** viewBox size */
  vb: [number, number];
  /** corner radius of the centre line */
  r: number;
  /** points of the centre line */
  p: Point[];
  /** widest lane, gap, and the most width all lanes may take together */
  w?: number;
  g?: number;
  b?: number;
}

export const ROUTES = {
  // The three routes below sit in a fixed-size drawing with labels on top. They run far past the
  // drawing's edge so they still reach the side of a very wide (or, for herop, a wide phone) screen.
  hero: { vb: [1920, 900], r: 200, p: [[-700, 707], [1010, 707], [1010, 300], [5000, 300]], w: 54, g: 6, b: 300 },
  herop: { vb: [390, 380], r: 140, p: [[-700, 255], [262, 255], [262, -20]], w: 42, g: 4, b: 230 },
  proj: { vb: [1920, 756], r: 200, p: [[-700, 556], [950, 556], [950, -900]], w: 54, g: 6, b: 300 },
  // Shapes people can pick for a project cover.
  s: { vb: [600, 450], r: 105, p: [[-20, 330], [300, 330], [300, 120], [620, 120]] },
  fall: { vb: [600, 450], r: 105, p: [[-20, 120], [300, 120], [300, 330], [620, 330]] },
  arch: { vb: [600, 450], r: 118, p: [[150, 470], [150, 170], [450, 170], [450, 470]] },
  rainbow: { vb: [600, 450], r: 205, p: [[95, 470], [95, 112], [505, 112], [505, 470]] },
  bridge: { vb: [600, 450], r: 105, p: [[-20, 345], [150, 345], [150, 115], [450, 115], [450, 345], [620, 345]] },
  point: { vb: [600, 450], r: 90, p: [[90, 480], [300, 40], [510, 480]] },
  lean: { vb: [600, 450], r: 112, p: [[70, 480], [215, 95], [500, 170], [470, 480]] },
  cup: { vb: [600, 450], r: 118, p: [[150, -20], [150, 280], [450, 280], [450, -20]] },
  dip: { vb: [600, 450], r: 105, p: [[-20, 105], [150, 105], [150, 335], [450, 335], [450, 105], [620, 105]] },
  sweep: { vb: [600, 450], r: 320, p: [[130, 470], [130, 120], [620, 120]] },
  corner: { vb: [600, 450], r: 130, p: [[300, 470], [300, 225], [620, 225]] },
  bend: { vb: [600, 450], r: 130, p: [[-20, 225], [300, 225], [300, 470]] },
  diag: { vb: [600, 450], r: 190, p: [[-20, 110], [240, 110], [420, 340], [620, 340]] },
  sprint: { vb: [600, 450], r: 200, p: [[-80, 490], [680, -40]] },
  peak: { vb: [600, 450], r: 120, p: [[-40, 400], [300, 130], [640, 400]] },
  valley: { vb: [600, 450], r: 120, p: [[-40, 50], [300, 320], [640, 50]] },
  wave: { vb: [600, 450], r: 105, p: [[-60, 300], [120, 150], [300, 300], [480, 150], [660, 300]] },
  down: { vb: [600, 450], r: 120, p: [[180, -20], [180, 225], [460, 225], [460, 470]] },
  hook: { vb: [600, 450], r: 105, p: [[620, 120], [190, 120], [190, 330], [620, 330]] },
  back: { vb: [600, 450], r: 105, p: [[-20, 120], [410, 120], [410, 330], [-20, 330]] },
  stairs: { vb: [600, 450], r: 60, p: [[-20, 380], [170, 380], [170, 225], [400, 225], [400, 70], [620, 70]] },
  snake: { vb: [600, 450], r: 66, p: [[90, 470], [90, 150], [230, 150], [230, 330], [370, 330], [370, 150], [510, 150], [510, 470]] },
  spiral: { vb: [600, 450], r: 64, p: [[-20, 388], [530, 388], [530, 72], [120, 72], [120, 258], [380, 258]] },
  // Fixed places in the site.
  wide: { vb: [1400, 420], r: 100, p: [[-20, 310], [620, 310], [620, 110], [1420, 110]] },
  end: { vb: [1400, 460], r: 110, p: [[-20, 130], [520, 130], [520, 350], [860, 350]] },
  swoop: { vb: [700, 900], r: 210, p: [[-20, 640], [380, 640], [380, -20]], w: 64, g: 7, b: 330 },
  gate: { vb: [1400, 520], r: 135, p: [[-20, 400], [420, 400], [420, 130], [980, 130], [980, 400], [1420, 400]] },
} satisfies Record<string, Route>;

export type RouteName = keyof typeof ROUTES;

/** "Y,W,-S" -> yellow and white filled, sky open. */
export function parseLanes(value: string): Lane[] {
  return value.split(",").map((part) => (part.startsWith("-") ? { color: part[1] as LaneColor, open: true } : { color: part as LaneColor, open: false }));
}

/** How wide each lane and the space between them is. More lanes means thinner lanes; there is no maximum. */
export function laneSize(route: RouteName, count: number, maxWidth?: number): { step: number; width: number; line: number } {
  const R: Route = ROUTES[route];
  const w0 = maxWidth ?? R.w ?? 40;
  const g0 = R.g ?? 5;
  const step = Math.min(w0 + g0, (R.b ?? Math.min(2 * R.r - 8, 200)) / Math.max(1, count));
  const width = step - (step * g0) / (w0 + g0);
  return { step, width, line: Math.max(0.9, Math.min(2.5, width * 0.07)) };
}

/** Top edge of lane `index` where the route starts, for labels that sit on the lanes. */
export function laneTop(route: "hero" | "herop" | "proj", index: number, count: number): number {
  const { step, width } = laneSize(route, count);
  return ROUTES[route].p[0]![1]! + (index - (count - 1) / 2) * step - width / 2;
}

/** One lane: the centre line moved sideways by `d`. */
export function lanePath(route: RouteName, d: number): string {
  const R: Route = ROUTES[route];
  const P = R.p;
  const u: Point[] = [];
  for (let i = 0; i < P.length - 1; i++) {
    const x = P[i + 1]![0] - P[i]![0];
    const y = P[i + 1]![1] - P[i]![1];
    const m = Math.hypot(x, y);
    u.push([x / m, y / m]);
  }
  const at = (q: Point, v: Point, t: number) => `${(q[0] + v[0] * t - v[1] * d).toFixed(1)} ${(q[1] + v[1] * t + v[0] * d).toFixed(1)}`;
  let path = `M${at(P[0]!, u[0]!, 0)}`;
  for (let i = 1; i < P.length - 1; i++) {
    const a = u[i - 1]!;
    const b = u[i]!;
    const cross = a[0] * b[1] - a[1] * b[0];
    const angle = Math.acos(Math.max(-1, Math.min(1, a[0] * b[0] + a[1] * b[1])));
    const t = R.r * Math.tan(angle / 2);
    const radius = (R.r - (cross > 0 ? d : -d)).toFixed(1);
    path += ` L${at(P[i]!, a, -t)} A${radius} ${radius} 0 0 ${cross > 0 ? 1 : 0} ${at(P[i]!, b, t)}`;
  }
  return `${path} L${at(P[P.length - 1]!, u[u.length - 1]!, 0)}`;
}
