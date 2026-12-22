import type { Lane, LaneColor } from "~/lib/stripes";

/** A project's cover: the background and shape its owner picked for the stripes. */

export const COVER_BACKGROUNDS = ["Navy", "Blue", "Coral", "Yellow", "Sky", "Grey"] as const;
export type CoverBackground = (typeof COVER_BACKGROUNDS)[number];
/** White is only used by the site itself, never as a cover. */
export type StripeBackground = CoverBackground | "White";

export const SHAPE_GROUPS = [
  {
    name: "Arches",
    shapes: [["Arch", "arch"], ["Rainbow", "rainbow"], ["Bridge", "bridge"], ["Pointed", "point"], ["Leaning", "lean"], ["Half arch", "sweep"], ["Side arch", "hook"], ["Tunnel", "back"], ["Cup", "cup"], ["Dip", "dip"]],
  },
  {
    name: "Curves",
    shapes: [["Climb", "s"], ["Fall", "fall"], ["Turn", "corner"], ["Bend", "bend"], ["Drop", "down"], ["Slide", "diag"], ["Wave", "wave"], ["Snake", "snake"]],
  },
  {
    name: "Sharper",
    shapes: [["Peak", "peak"], ["Valley", "valley"], ["Sprint", "sprint"], ["Stairs", "stairs"], ["Spiral", "spiral"]],
  },
] as const;

export type CoverShape = (typeof SHAPE_GROUPS)[number]["shapes"][number][1];
export const COVER_SHAPES: readonly CoverShape[] = SHAPE_GROUPS.flatMap((group) => group.shapes.map(([, value]) => value));

export const shapeLabel = (shape: CoverShape): string =>
  SHAPE_GROUPS.flatMap((group) => [...group.shapes] as [string, string][]).find(([, value]) => value === shape)?.[0] ?? "Arch";

export const isCoverShape = (value: unknown): value is CoverShape => typeof value === "string" && (COVER_SHAPES as readonly string[]).includes(value);
export const isCoverBackground = (value: unknown): value is CoverBackground => typeof value === "string" && (COVER_BACKGROUNDS as readonly string[]).includes(value);

/** The order lanes are coloured in on each background, so neighbours always differ and stay readable. */
const PALETTES: Record<CoverBackground, LaneColor[]> = {
  Navy: ["Y", "W", "S", "C"],
  Blue: ["W", "Y", "S", "C"],
  Coral: ["N", "W", "Y", "S"],
  Yellow: ["N", "W", "B", "C"],
  Sky: ["B", "W", "C", "N", "Y"],
  Grey: ["B", "C", "N", "Y", "S"],
};

/** Projects from before covers existed get a look worked out from their id, so it never changes. */
export function coverOf(project: { id: number; coverShape?: string | null; coverBackground?: string | null }): { shape: CoverShape; background: CoverBackground } {
  return {
    shape: isCoverShape(project.coverShape) ? project.coverShape : COVER_SHAPES[(project.id * 7) % COVER_SHAPES.length]!,
    background: isCoverBackground(project.coverBackground) ? project.coverBackground : COVER_BACKGROUNDS[(project.id * 5) % COVER_BACKGROUNDS.length]!,
  };
}

/**
 * One lane per person: first everyone on the team, then the open spots.
 * `filledOpen` marks open spots to draw filled (the role being hovered or applied for).
 */
export function lanesFor(background: CoverBackground, filled: number, open: number, filledOpen?: (index: number) => boolean): Lane[] {
  const palette = PALETTES[background];
  return Array.from({ length: Math.max(1, filled + open) }, (_, index) => ({
    color: palette[index % palette.length]!,
    open: index >= filled && !filledOpen?.(index - filled),
  }));
}

/** The background as CSS. Navy and grey follow the theme, the rest are the same in both. */
export function backgroundCss(background: StripeBackground): string {
  return {
    White: "var(--page)",
    Grey: "var(--panel)",
    Navy: "var(--band)",
    Blue: "#1D46F2",
    Coral: "#FF6A4D",
    Yellow: "#FFC83D",
    Sky: "#9CC8FF",
  }[background];
}

export function laneCss(color: LaneColor, background: StripeBackground): string {
  const light = background === "White" || background === "Grey";
  if (color === "N") return light ? "var(--lane-navy)" : "#0A1230";
  if (color === "B") return light ? "var(--lane-blue)" : background === "Navy" ? "var(--lane-blue-on-navy)" : "#1D46F2";
  return { W: "#FFFFFF", C: "#FF6A4D", Y: "#FFC83D", S: "#9CC8FF" }[color];
}

/** Text on a filled lane, or on the background when the lane is open. */
export function laneTextCss(lane: Lane, background: StripeBackground): string {
  if (lane.open) return coverTextCss(background);
  if (lane.color === "B") return "#FFFFFF";
  if (lane.color === "N") return background === "White" || background === "Grey" ? "var(--on-lane-navy)" : "#FFFFFF";
  return "#0A1230";
}

export function coverTextCss(background: StripeBackground): string {
  if (background === "Navy" || background === "Blue") return "#FFFFFF";
  if (background === "White" || background === "Grey") return "var(--text)";
  return "#0A1230";
}

/** Which look the navigation takes when it sits on this background. */
export const navTone = (background: StripeBackground): "white" | "ink" | "theme" =>
  background === "Navy" || background === "Blue" ? "white" : background === "White" || background === "Grey" ? "theme" : "ink";

/** "3D Art", "3D Art and Sound", "Video, Music and 4 more" */
export function needsText(roles: { title: string }[]): string {
  const names = roles.map((role) => role.title);
  if (names.length === 0) return "The team is complete";
  if (names.length === 1) return `Needs ${names[0]}`;
  if (names.length <= 3) return `Needs ${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}`;
  return `Needs ${names.slice(0, 2).join(", ")} and ${names.length - 2} more`;
}
