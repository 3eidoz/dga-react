// No "use client": a progress bar has no state or handlers, so it renders as a React Server Component.
import { forwardRef, useId, type CSSProperties, type HTMLAttributes, type ReactNode } from "react";
import { cx } from "./cx.js";

export type ProgressBarSize = "sm" | "md" | "lg";
export type ProgressBarTone = "primary" | "neutral";
export type ProgressBarStatus = "error" | "success";

type Status =
  | {
      status?: undefined;
      /** Text under the bar. */
      helperText?: ReactNode;
    }
  | {
      /**
       * Fills the bar and changes its colour. Colour alone must not carry the state, so a status needs
       * helper text that says it in words, for example "Upload failed".
       */
      status: ProgressBarStatus;
      helperText: ReactNode;
    };

export type ProgressBarProps = Omit<
  HTMLAttributes<HTMLDivElement>,
  "children" | "role" | "aria-label" | "aria-labelledby"
> &
  Status & {
    /** Visible name of the bar, for example "Uploading passport.pdf". */
    label: ReactNode;
    /** Hide the label visually. It stays available to screen readers. */
    labelHidden?: boolean;
    /** Current value from 0 to `max`. Leave it out for an indeterminate bar (work with no known end). */
    value?: number;
    /** Default 100. */
    max?: number;
    /**
     * Text form of the value for screen readers, and for the figure printed inside a `lg` bar. Pass a
     * localized string such as "٥٠٪" or "50%". Without it the bar reports the plain number.
     */
    valueText?: string;
    size?: ProgressBarSize;
    tone?: ProgressBarTone;
  };

/**
 * A linear progress bar. It is a `div` with `role="progressbar"` rather than the native `progress`
 * element, because the Figma design needs a rounded fill and a figure inside the fill, and `progress`
 * cannot be styled that consistently across engines. The ARIA contract is the same: a name, a minimum,
 * a maximum and a current value (or none, when indeterminate).
 */
export const ProgressBar = forwardRef<HTMLDivElement, ProgressBarProps>(function ProgressBar(
  {
    label,
    labelHidden = false,
    value,
    max = 100,
    valueText,
    size = "md",
    tone = "primary",
    status,
    helperText,
    className,
    ...props
  },
  ref,
) {
  const id = useId();
  const labelId = `${id}-label`;
  const helperId = `${id}-helper`;
  const indeterminate = value == null && status == null;
  const clamped = value == null ? 0 : Math.min(Math.max(value, 0), max);
  const percent = status != null ? 100 : max > 0 ? (clamped / max) * 100 : 0;
  const hasHelper = helperText != null && helperText !== false;
  const shown = valueText ?? `${Math.round(percent)}%`;

  return (
    <div
      {...props}
      ref={ref}
      className={cx("msh-progress", className)}
      data-size={size}
      data-tone={tone}
      data-status={status}
      data-indeterminate={indeterminate || undefined}
    >
      <div id={labelId} className={labelHidden ? "msh-visually-hidden" : "msh-progress__label"}>
        {label}
      </div>
      <div
        className="msh-progress__track"
        role="progressbar"
        aria-labelledby={labelId}
        aria-describedby={hasHelper ? helperId : undefined}
        aria-valuemin={0}
        aria-valuemax={max}
        aria-valuenow={indeterminate ? undefined : clamped}
        aria-valuetext={indeterminate ? undefined : valueText}
      >
        <div
          className="msh-progress__fill"
          style={indeterminate ? undefined : ({ "--_value": `${percent}%` } as CSSProperties)}
        >
          {size === "lg" && !indeterminate && (
            <span className="msh-progress__value" aria-hidden="true">
              {shown}
            </span>
          )}
        </div>
      </div>
      {hasHelper && (
        <div id={helperId} className="msh-progress__helper">
          {helperText}
        </div>
      )}
    </div>
  );
});
