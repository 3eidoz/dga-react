// No "use client": a static Alert renders as a React Server Component.
import { forwardRef, type HTMLAttributes, type ReactNode } from "react";
import { cx } from "./cx.js";

export type AlertTone = "info" | "success" | "warning" | "danger" | "neutral";

type Dismiss =
  | {
      /**
       * Called by the close button; remove the alert here. If focus is lost when the alert goes, it moves to the
       * next focusable element after the alert, or the one before it. To send focus somewhere else, focus that
       * element yourself in `onDismiss` or in an effect after the alert is removed.
       */
      onDismiss: () => void;
      /** Accessible name of the close button. */
      dismissLabel: string;
    }
  | { onDismiss?: never; dismissLabel?: never };

export type AlertProps = Omit<HTMLAttributes<HTMLDivElement>, "title"> &
  Dismiss & {
    tone?: AlertTone;
    /**
     * "tinted" (default) fills the alert with the tone colour. "white" keeps a white fill and a neutral title,
     * so only the accent bar and the icon carry the tone.
     */
    appearance?: "tinted" | "white";
    title: ReactNode;
    /** A row of buttons under the message, for example two `Button`s (md, secondary or transparent). */
    actions?: ReactNode;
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

/**
 * Removing the focused close button drops focus to the page, and screen readers then restart from the top.
 * Collect the neighbours before the consumer removes the alert: the ones after it first, then the ones before it,
 * nearest first. Once React has committed the removal (the timeout), focus the first that accepts focus, but
 * only if focus was lost, so a consumer that moved focus itself keeps its choice. Calling focus() and checking
 * it took is what skips disabled, hidden and inert elements.
 */
function dismissAndKeepFocus(button: HTMLButtonElement, onDismiss: () => void) {
  const alert = button.closest(".msh-alert")!;
  const after: HTMLElement[] = [];
  const before: HTMLElement[] = [];
  for (const el of document.querySelectorAll<HTMLElement>(
    "a[href],button,input,select,textarea,[tabindex]",
  )) {
    if (el.tabIndex < 0 || alert.contains(el)) continue;
    if (alert.compareDocumentPosition(el) & Node.DOCUMENT_POSITION_FOLLOWING) after.push(el);
    else before.unshift(el);
  }
  onDismiss();
  setTimeout(() => {
    const active = document.activeElement;
    if (active && active !== document.body && (active !== button || button.isConnected)) return;
    for (const el of [...after, ...before]) {
      el.focus();
      if (document.activeElement === el) return;
    }
  });
}

export const Alert = forwardRef<HTMLDivElement, AlertProps>(function Alert(
  {
    tone = "info",
    appearance = "tinted",
    title,
    actions,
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
      className={cx("msh-alert", className)}
      data-tone={tone}
      data-appearance={appearance === "white" ? "white" : undefined}
    >
      <span className="msh-alert__icon">
        <Glyph d={glyphs[tone]} />
        {toneLabel && <span className="msh-visually-hidden">{toneLabel}</span>}
      </span>
      <div className="msh-alert__content">
        <p className="msh-alert__title">{title}</p>
        {children != null && children !== false && children !== "" && (
          <div className="msh-alert__body">{children}</div>
        )}
      </div>
      {onDismiss && (
        <button
          type="button"
          className="msh-alert__dismiss"
          aria-label={dismissLabel}
          onClick={(event) => dismissAndKeepFocus(event.currentTarget, onDismiss)}
        >
          <Glyph d="M7 7l10 10M17 7L7 17" />
        </button>
      )}
      {actions != null && actions !== false && <div className="msh-alert__actions">{actions}</div>}
    </div>
  );
});
