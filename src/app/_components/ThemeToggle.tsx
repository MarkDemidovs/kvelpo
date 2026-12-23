"use client";

import ChipGroup from "./ChipGroup";
import { useTheme, type Theme } from "./ThemeProvider";

const OPTIONS: { value: Theme; label: string }[] = [
  { value: "light", label: "Light" },
  { value: "dark", label: "Dark" },
  { value: "system", label: "System" },
];

/** Light / Dark / System. "System" follows the device. */
export default function ThemeToggle() {
  const { theme, setTheme } = useTheme();
  return <ChipGroup label="Theme" options={OPTIONS} value={theme} onChange={setTheme} chipClass="!px-3.5" />;
}
