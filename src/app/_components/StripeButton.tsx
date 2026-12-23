import type { ButtonHTMLAttributes } from "react";

/** Resolves when a stripe that started filling now is full. */
export const stripeFilled = () => new Promise<void>((resolve) => setTimeout(resolve, 450));

/** A button that a stripe of colour runs across once it is pressed. Set `filled` back to false when saving fails. */
export default function StripeButton({ filled, color, hint = false, className = "", children, ...rest }: Omit<ButtonHTMLAttributes<HTMLButtonElement>, "color"> & { filled: boolean; color: string; hint?: boolean; children: string }) {
  return (
    <button type="button" {...rest} data-on={filled} className={`btn stripe-btn ${className}`}>
      {children}
      <span aria-hidden="true" className={`stripe-fill ${hint ? "stripe-hint" : ""}`} style={{ background: color }}>{children}</span>
    </button>
  );
}
