// No "use client": steps have no state or handlers, so they render as React Server Components.
import { forwardRef, type HTMLAttributes, type LiHTMLAttributes, type ReactNode } from "react";
import { cx } from "./cx.js";

export type ProgressIndicatorOrientation = "horizontal" | "vertical";
export type ProgressIndicatorVariant = "circles" | "dots";
export type ProgressIndicatorStepStatus = "completed" | "current" | "upcoming";

export type ProgressIndicatorProps = Omit<HTMLAttributes<HTMLOListElement>, "aria-label"> & {
  /** Accessible name of the list, for example "Application steps". */
  label: string;
  /** `ProgressIndicatorStep` elements, in order. */
  children: ReactNode;
  /** Default `horizontal`. */
  orientation?: ProgressIndicatorOrientation;
  /** Numbered circles (default) or small dots without numbers. */
  variant?: ProgressIndicatorVariant;
};

/**
 * A row or column of the steps in a process and where the user is in it. It renders `ol > li` and marks
 * the current step with `aria-current="step"`. It does not navigate: steps are not links or buttons, so
 * nothing here takes focus. A step that links back to an earlier page is a different pattern.
 */
export const ProgressIndicator = forwardRef<HTMLOListElement, ProgressIndicatorProps>(
  function ProgressIndicator(
    { label, orientation = "horizontal", variant = "circles", className, children, ...props },
    ref,
  ) {
    return (
      <ol
        {...props}
        ref={ref}
        aria-label={label}
        className={cx("msh-steps", className)}
        data-orientation={orientation}
        data-variant={variant}
      >
        {children}
      </ol>
    );
  },
);

export type ProgressIndicatorStepProps = Omit<LiHTMLAttributes<HTMLLIElement>, "children" | "title"> & {
  /** Name of the step. */
  title: ReactNode;
  description?: ReactNode;
  status: ProgressIndicatorStepStatus;
  /**
   * The status in words for screen readers, for example "Completed", "Current step" or "Not started".
   * Required: the circle and its colour alone must not say where the user is.
   */
  statusLabel: string;
};

/** One step. Put it inside `ProgressIndicator`. The number in the circle comes from the list position. */
export const ProgressIndicatorStep = forwardRef<HTMLLIElement, ProgressIndicatorStepProps>(
  function ProgressIndicatorStep({ title, description, status, statusLabel, className, ...props }, ref) {
    return (
      <li
        {...props}
        ref={ref}
        className={cx("msh-steps__step", className)}
        data-status={status}
        aria-current={status === "current" ? "step" : undefined}
      >
        <span className="msh-steps__marker" aria-hidden="true" />
        <span className="msh-steps__content">
          <span className="msh-steps__title">
            {title}
            <span className="msh-visually-hidden">: {statusLabel}</span>
          </span>
          {description != null && description !== false && (
            <span className="msh-steps__description">{description}</span>
          )}
        </span>
      </li>
    );
  },
);
