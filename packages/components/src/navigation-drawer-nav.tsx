import type { ReactNode } from "react";
import { cx } from "./cx.js";
import { safeUrl } from "./safe-url.js";

export type NavigationDrawerTone = "white" | "gray" | "green";

export interface NavigationDrawerNavProps {
  /** Names the navigation landmark, for example "Site". */
  label: string;
  /** Figma Background Color. On `green`, labels and states switch to the on-color set. */
  tone?: NavigationDrawerTone;
  /** The 72px header: usually the logo. It needs its own text alternative; the library ships none. */
  header?: ReactNode;
  /** Controls placed at the end of the header, such as a close button. */
  headerActions?: ReactNode;
  /** `NavigationDrawerLink`, `NavigationDrawerGroup` and `NavigationDrawerDivider` elements. */
  children: ReactNode;
  className?: string;
}

/**
 * The drawer panel on its own, for a docked sidebar. Native and server-safe. `NavigationDrawer` puts the same
 * panel in a modal dialog for small screens.
 */
export function NavigationDrawerNav({
  label,
  tone = "white",
  header,
  headerActions,
  children,
  className,
}: NavigationDrawerNavProps) {
  return (
    <div className={cx("msh-nav-drawer", className)} data-tone={tone}>
      {(header || headerActions) && (
        <div className="msh-nav-drawer__header">
          <div className="msh-nav-drawer__brand">{header}</div>
          {headerActions}
        </div>
      )}
      <nav aria-label={label} className="msh-nav-drawer__nav">
        <ul className="msh-nav-drawer__list">{children}</ul>
      </nav>
    </div>
  );
}

export interface NavigationDrawerLinkProps {
  href: string;
  children: ReactNode;
  /** Marks the page the user is on (`aria-current="page"`). */
  current?: boolean;
  /** Optional 16px icon before the label. Decorative: hidden from assistive technology. */
  icon?: ReactNode;
  /** Optional text or tag at the end, such as a count. */
  badge?: ReactNode;
  /** Renders text that is not a link, announced as dimmed. */
  disabled?: boolean;
  className?: string;
}

export function NavigationDrawerLink({
  href,
  children,
  current,
  icon,
  badge,
  disabled,
  className,
}: NavigationDrawerLinkProps) {
  const body = (
    <>
      {icon && (
        <span className="msh-nav-drawer__icon" aria-hidden="true">
          {icon}
        </span>
      )}
      <span className="msh-nav-drawer__label">{children}</span>
      {badge && <span className="msh-nav-drawer__badge">{badge}</span>}
    </>
  );
  return (
    <li>
      {disabled ? (
        <span className={cx("msh-nav-drawer__link", className)} aria-disabled="true">
          {body}
        </span>
      ) : (
        <a
          className={cx("msh-nav-drawer__link", className)}
          href={safeUrl(href)}
          aria-current={current ? "page" : undefined}
        >
          {body}
        </a>
      )}
    </li>
  );
}

export interface NavigationDrawerGroupProps {
  /** The parent row's label. */
  label: string;
  /** Optional 16px icon before the label. Decorative: hidden from assistive technology. */
  icon?: ReactNode;
  /** Start expanded, for example when the current page is inside. */
  defaultExpanded?: boolean;
  /** `NavigationDrawerLink` elements (Figma level 2). */
  children: ReactNode;
  className?: string;
}

/** An expandable parent. A native `details` disclosure, so it works without JavaScript. */
export function NavigationDrawerGroup({
  label,
  icon,
  defaultExpanded,
  children,
  className,
}: NavigationDrawerGroupProps) {
  return (
    <li>
      <details className={cx("msh-nav-drawer__group", className)} open={defaultExpanded}>
        <summary className="msh-nav-drawer__link">
          {icon && (
            <span className="msh-nav-drawer__icon" aria-hidden="true">
              {icon}
            </span>
          )}
          <span className="msh-nav-drawer__label">{label}</span>
          <svg
            className="msh-nav-drawer__chevron"
            viewBox="0 0 16 16"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
            focusable="false"
          >
            <path d="M4 6l4 4 4-4" />
          </svg>
        </summary>
        <ul className="msh-nav-drawer__sublist">{children}</ul>
      </details>
    </li>
  );
}

export function NavigationDrawerDivider() {
  return <li aria-hidden="true" className="msh-nav-drawer__divider" />;
}
