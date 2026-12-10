// No "use client": a static Notification renders as a React Server Component. A dismissible one is used from
// client code, because `onDismiss` is a function.
import { forwardRef, type HTMLAttributes, type ReactNode } from "react";
import { cx } from "./cx.js";
import { dismissAndKeepFocus } from "./dismiss-focus.js";

export type NotificationTone = "info" | "success" | "warning" | "danger" | "neutral";

type Dismiss =
  | {
      /** Called by the close button; remove the notification here. Focus moves to a neighbour if it would be lost. */
      onDismiss: () => void;
      /** Accessible name of the close button. */
      dismissLabel: string;
    }
  | { onDismiss?: never; dismissLabel?: never };

export type NotificationProps = Omit<HTMLAttributes<HTMLDivElement>, "title"> &
  Dismiss & {
    /** `danger` is the Figma "Critical" style. */
    tone?: NotificationTone;
    /** The bold opening words, for example "Important:". */
    lead?: ReactNode;
    /** A row of links or small buttons after the message. */
    actions?: ReactNode;
    /** Accessible name of the icon, for example "خطأ" or "Error". */
    toneLabel?: string;
    /**
     * Only for a notification added after the page has loaded. "assertive" interrupts the user. For "polite",
     * keep a `role="status"` container on the page and insert into it: a region inserted already filled is often
     * not announced. Leave "off" for content present at first render.
     */
    live?: "off" | "polite" | "assertive";
  };

// Original placeholder glyphs. The DGA icon set is not redistributed.
const glyphs: Record<NotificationTone, string> = {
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

/**
 * A page-wide message: a coloured strip with an icon, a bold lead, the message, optional actions and an optional
 * close button (ADR 0014). It stays until the user dismisses it or the page removes it. Use `Alert` for a message
 * inside content and `Notification` for one that spans the page. It has no live role unless `live` is set.
 */
export const Notification = forwardRef<HTMLDivElement, NotificationProps>(function Notification(
  {
    tone = "info",
    lead,
    actions,
    toneLabel,
    live = "off",
    onDismiss,
    dismissLabel,
    className,
    children,
    ...props
  },
  ref,
) {
  const role = live === "assertive" ? "alert" : live === "polite" ? "status" : undefined;
  return (
    <div
      {...props}
      ref={ref}
      role={role ?? props.role}
      className={cx("msh-notification", className)}
      data-tone={tone}
    >
      <div className="msh-notification__row">
        <span className="msh-notification__icon">
          <Glyph d={glyphs[tone]} />
          {toneLabel && <span className="msh-visually-hidden">{toneLabel}</span>}
        </span>
        <p className="msh-notification__message">
          {lead != null && lead !== false && <strong className="msh-notification__lead">{lead} </strong>}
          {children}
        </p>
        {actions != null && actions !== false && <div className="msh-notification__actions">{actions}</div>}
        {onDismiss && (
          <button
            type="button"
            className="msh-notification__dismiss"
            aria-label={dismissLabel}
            onClick={(event) =>
              dismissAndKeepFocus(
                event.currentTarget,
                event.currentTarget.closest(".msh-notification")!,
                onDismiss,
              )
            }
          >
            <Glyph d="M7 7l10 10M17 7L7 17" />
          </button>
        )}
      </div>
    </div>
  );
});
