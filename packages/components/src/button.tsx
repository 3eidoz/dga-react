"use client";

import { forwardRef, type ButtonHTMLAttributes, type MouseEvent, type ReactNode } from "react";
import { cx } from "./cx.js";

export type ButtonVariant =
  "primary" | "neutral" | "secondary-solid" | "secondary-outline" | "subtle" | "transparent" | "danger";
/** The styles that accept `destructive`. Figma has no destructive neutral, and `danger` already is one. */
export type DestructiveCapableVariant = Exclude<ButtonVariant, "neutral" | "danger">;
export type ButtonSize = "lg" | "md" | "sm";

type Content =
  | {
      children: ReactNode;
      /** Decorative icon before the label. Hidden from assistive technology. */
      startIcon?: ReactNode;
      /** Decorative icon after the label. Hidden from assistive technology. */
      endIcon?: ReactNode;
      icon?: never;
      label?: never;
    }
  | {
      /** Icon-only button. It needs a text label because an icon alone has no accessible name. */
      icon: ReactNode;
      /** Read by screen readers and hidden visually, for example "Close". */
      label: string;
      children?: never;
      startIcon?: never;
      endIcon?: never;
    };

type Tone =
  | {
      variant?: DestructiveCapableVariant;
      /**
       * Red version of the style, for actions that delete or cannot be undone. `variant="primary"` with
       * `destructive` looks the same as `variant="danger"`, which is kept for existing code.
       */
      destructive?: boolean;
    }
  | { variant: "neutral" | "danger"; destructive?: never };

export type ButtonProps = Omit<ButtonHTMLAttributes<HTMLButtonElement>, "children"> &
  Content &
  Tone & {
    size?: ButtonSize;
    /** For dark or brand-coloured backgrounds. Not available for `danger`. */
    onColor?: boolean;
    /**
     * Makes this a toggle button: sets `aria-pressed` and the selected style. Leave it undefined for an
     * ordinary button.
     */
    isSelected?: boolean;
    /** Blocks activation but keeps the button focusable, so keyboard users do not lose their place. */
    isPending?: boolean;
    /** Announced to screen readers while pending. Supply it in the page language. */
    pendingLabel?: string;
  };

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  {
    variant = "primary",
    destructive = false,
    size = "lg",
    onColor = false,
    isSelected,
    startIcon,
    endIcon,
    icon,
    label,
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
        data-destructive={destructive || undefined}
        data-size={size}
        data-on-color={onColor || undefined}
        data-selected={isSelected || undefined}
        data-icon-only={icon != null || undefined}
        aria-pressed={isSelected ?? props["aria-pressed"]}
        data-pending={isPending ? "" : undefined}
        aria-disabled={isBlocked || undefined}
        onClickCapture={handleClickCapture}
      >
        {isPending && <span className="msh-button__spinner" aria-hidden="true" />}
        {icon != null ? (
          <>
            <span className="msh-button__icon" aria-hidden="true">
              {icon}
            </span>
            <span className="msh-visually-hidden">{label}</span>
          </>
        ) : (
          <>
            {startIcon != null && (
              <span className="msh-button__icon" aria-hidden="true">
                {startIcon}
              </span>
            )}
            {children}
            {endIcon != null && (
              <span className="msh-button__icon" aria-hidden="true">
                {endIcon}
              </span>
            )}
          </>
        )}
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
