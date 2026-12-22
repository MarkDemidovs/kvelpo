"use client";

import { useTheme, type Theme } from "./ThemeProvider";

const OPTIONS: { value: Theme; label: string }[] = [
  { value: "light", label: "Light" },
  { value: "dark", label: "Dark" },
  { value: "system", label: "System" },
];

/** Light / Dark / System. "System" follows the device. */
export default function ThemeToggle() {
  const { theme, setTheme } = useTheme();
  return (
    <div role="group" aria-label="Theme" className="chips">
      {OPTIONS.map((option) => (
        <button key={option.value} type="button" aria-pressed={theme === option.value} onClick={() => setTheme(option.value)} className="chip !px-3.5">
          {option.label}
        </button>
      ))}
    </div>
  );
}
