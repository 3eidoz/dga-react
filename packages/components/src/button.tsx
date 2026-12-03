"use client";

import { forwardRef, type ButtonHTMLAttributes, type MouseEvent } from "react";
import { cx } from "./cx.js";

export type ButtonVariant = "primary" | "neutral" | "secondary-outline" | "subtle" | "danger";
export type ButtonSize = "lg" | "md" | "sm";

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  /** Blocks activation but keeps the button focusable, so keyboard users do not lose their place. */
  isPending?: boolean;
  /** Announced to screen readers while pending. Supply it in the page language. */
  pendingLabel?: string;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  {
    variant = "primary",
    size = "lg",
    isPending = false,
    pendingLabel,
    type = "button",
    className,
    onClickCapture,
    children,
    ...props
  },
  ref,
) {
  const isBlocked = isPending || props["aria-disabled"] === true || props["aria-disabled"] === "true";

  // Runs in the capture phase, so neither the consumer's handlers nor an ancestor's onClick
  // (a clickable card or row) see a blocked activation.
  function handleClickCapture(event: MouseEvent<HTMLButtonElement>) {
    if (isBlocked) {
      // preventDefault also cancels implicit form submission.
      event.preventDefault();
      event.stopPropagation();
      return;
    }
    onClickCapture?.(event);
  }

  return (
    <>
      <button
        {...props}
        ref={ref}
        type={type}
        className={cx("msh-button", className)}
        data-variant={variant}
        data-size={size}
        data-pending={isPending ? "" : undefined}
        aria-disabled={isBlocked || undefined}
        onClickCapture={handleClickCapture}
      >
        {isPending && <span className="msh-button__spinner" aria-hidden="true" />}
        {children}
      </button>
      {pendingLabel !== undefined && (
        // The live region must exist before its text changes, or it is not announced.
        <span role="status" className="msh-visually-hidden">
          {isPending ? pendingLabel : ""}
        </span>
      )}
    </>
  );
});
