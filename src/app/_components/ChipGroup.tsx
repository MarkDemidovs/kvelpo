"use client";

import { useSlide } from "./useSlide";

export interface ChipOption<T> {
  value: T;
  label: string;
  lang?: string;
}

/** Pick one of a few. The filled marker slides to the choice. */
export default function ChipGroup<T extends string | number>({ label, options, value, onChange, disabled, className = "", chipClass = "" }: { label: string; options: readonly ChipOption<T>[]; value: T | null; onChange: (value: T) => void; disabled?: boolean; className?: string; chipClass?: string }) {
  const ref = useSlide<HTMLDivElement>();
  return (
    <div ref={ref} role="group" aria-label={label} className={`chips slide ${className}`}>
      {options.map((option) => (
        <button key={option.value} type="button" lang={option.lang} disabled={disabled} aria-pressed={option.value === value} data-on={option.value === value} onClick={() => onChange(option.value)} className={`chip ${chipClass}`}>
          {option.label}
        </button>
      ))}
      <div aria-hidden="true" className="slide-marker slide-fill chips">
        {options.map((option) => <span key={option.value} className={`chip ${chipClass}`}>{option.label}</span>)}
      </div>
    </div>
  );
}
