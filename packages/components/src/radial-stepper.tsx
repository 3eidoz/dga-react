// No "use client": a radial stepper has no state or handlers, so it renders as a React Server Component.
import { forwardRef, type HTMLAttributes, type ReactNode } from "react";
import { cx } from "./cx.js";

export type RadialStepperSize = 40 | 48 | 64 | 80 | 120;
export type RadialStepperTone = "primary" | "neutral";

export type RadialStepperProps = Omit<HTMLAttributes<HTMLDivElement>, "title"> & {
  /** The step the user is on, from 1 to `total`. */
  current: number;
  total: number;
  /**
   * The position in words, in the page language, for example "2 of 4" or "٢ من ٤". It is printed in the
   * ring and read by screen readers. Required: the arc alone says nothing to assistive technology.
   */
  progressText: string;
  /** Name of the current step. */
  title: ReactNode;
  description?: ReactNode;
  /** The next step, for example "Next: Documents". */
  next?: ReactNode;
  /** Ring diameter in px. Default 80. */
  size?: RadialStepperSize;
  tone?: RadialStepperTone;
  /** For dark or brand backgrounds: a white arc on a translucent white track. */
  onColor?: boolean;
};

/**
 * A ring showing how far through a process the user is, with the step name beside it. The ring is
 * decorative (`aria-hidden`); the same information is the text `progressText`, so nothing depends on
 * seeing the arc. It does not navigate or take focus.
 */
export const RadialStepper = forwardRef<HTMLDivElement, RadialStepperProps>(function RadialStepper(
  {
    current,
    total,
    progressText,
    title,
    description,
    next,
    size = 80,
    tone = "primary",
    onColor = false,
    className,
    ...props
  },
  ref,
) {
  const fraction = total > 0 ? Math.min(Math.max(current, 0), total) / total : 0;
  return (
    <div
      {...props}
      ref={ref}
      className={cx("msh-radial", className)}
      data-size={size}
      data-tone={tone}
      data-on-color={onColor || undefined}
    >
      <span className="msh-radial__ring">
        <svg viewBox="0 0 100 100" aria-hidden="true" focusable="false">
          <circle className="msh-radial__track" cx="50" cy="50" r="45.5" pathLength="100" />
          <circle
            className="msh-radial__arc"
            cx="50"
            cy="50"
            r="45.5"
            pathLength="100"
            strokeDasharray={`${fraction * 100} 100`}
          />
        </svg>
        <span className="msh-radial__progress">{progressText}</span>
      </span>
      <span className="msh-radial__text">
        <span className="msh-radial__title">{title}</span>
        {description != null && description !== false && (
          <span className="msh-radial__description">{description}</span>
        )}
        {next != null && next !== false && <span className="msh-radial__next">{next}</span>}
      </span>
    </div>
  );
});
