// No "use client": a static Alert renders as a React Server Component.
import { forwardRef, type HTMLAttributes, type ReactNode } from "react";
import { cx } from "./cx.js";

export type AlertTone = "info" | "success" | "warning" | "danger" | "neutral";

type Dismiss =
  | { onDismiss: () => void; /** Accessible name of the close button. */ dismissLabel: string }
  | { onDismiss?: never; dismissLabel?: never };

export type AlertProps = Omit<HTMLAttributes<HTMLDivElement>, "title"> &
  Dismiss & {
    tone?: AlertTone;
    title: ReactNode;
    /** Accessible name of the icon, for example "خطأ" or "Error". */
    toneLabel?: string;
    /**
     * Only for messages that appear after the page has loaded. "assertive" interrupts the user.
     * For "polite", keep a role="status" container on the page instead: a region inserted already
     * filled is often not announced. Leave "off" for content present at first render.
     */
    announce?: "off" | "polite" | "assertive";
  };

// Original placeholder glyphs. The DGA icon set is not redistributed.
const glyphs: Record<AlertTone, string> = {
  info: "M12 11v6M12 7.5v.01",
  neutral: "M12 11v6M12 7.5v.01",
  success: "M7 12.5l3.5 3.5L17 9",
  warning: "M12 7v6M12 16.5v.01",
  danger: "M8.5 8.5l7 7M15.5 8.5l-7 7",
};

function Glyph({ d }: { d: string }) {
  return (
    <svg
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      <path d={d} />
    </svg>
  );
}

export const Alert = forwardRef<HTMLDivElement, AlertProps>(function Alert(
  {
    tone = "info",
    title,
    toneLabel,
    announce = "off",
    onDismiss,
    dismissLabel,
    className,
    children,
    ...props
  },
  ref,
) {
  const role = announce === "assertive" ? "alert" : announce === "polite" ? "status" : undefined;
  return (
    <div
      {...props}
      ref={ref}
      role={role ?? props.role}
      className={cx("dga-alert", className)}
      data-tone={tone}
    >
      <span className="dga-alert__icon">
        <Glyph d={glyphs[tone]} />
        {toneLabel && <span className="dga-visually-hidden">{toneLabel}</span>}
      </span>
      <div className="dga-alert__content">
        <p className="dga-alert__title">{title}</p>
        {children != null && children !== false && children !== "" && (
          <div className="dga-alert__body">{children}</div>
        )}
      </div>
      {onDismiss && (
        <button type="button" className="dga-alert__dismiss" aria-label={dismissLabel} onClick={onDismiss}>
          <Glyph d="M7 7l10 10M17 7L7 17" />
        </button>
      )}
    </div>
  );
});
