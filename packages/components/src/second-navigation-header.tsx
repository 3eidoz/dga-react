import type { ReactNode } from "react";
import { cx } from "./cx.js";
import { safeUrl } from "./safe-url.js";

export interface SecondNavigationHeaderProps {
  /** Names the navigation landmark, for example "Secondary". It must differ from the main navigation's label. */
  label: string;
  /** Figma Style: `gray` or `primary` (green). On `primary`, use on-color buttons for actions. */
  tone?: "gray" | "primary";
  /** `SecondNavigationHeaderLink` elements. */
  children: ReactNode;
  /** Icon buttons at the end, 32px each. Give each an accessible name. */
  actions?: ReactNode;
  className?: string;
}

/**
 * A thin strip under the main header. Renders a `div` holding a labelled `nav`, not a second `header`, because
 * a page has one banner (ADR 0009). Native and server-safe.
 */
export function SecondNavigationHeader({
  label,
  tone = "gray",
  children,
  actions,
  className,
}: SecondNavigationHeaderProps) {
  return (
    <div className={cx("msh-second-nav", className)} data-tone={tone}>
      <div className="msh-second-nav__content">
        <nav aria-label={label} className="msh-second-nav__nav">
          <ul className="msh-second-nav__list">{children}</ul>
        </nav>
        {actions && <div className="msh-second-nav__actions">{actions}</div>}
      </div>
    </div>
  );
}

export interface SecondNavigationHeaderLinkProps {
  href: string;
  children: ReactNode;
  /** Marks the page the user is on (`aria-current="page"`). */
  current?: boolean;
  /** Optional 24px icon before the label. Decorative: hidden from assistive technology. */
  icon?: ReactNode;
  className?: string;
}

export function SecondNavigationHeaderLink({
  href,
  children,
  current,
  icon,
  className,
}: SecondNavigationHeaderLinkProps) {
  return (
    <li>
      <a
        className={cx("msh-second-nav__link", className)}
        href={safeUrl(href)}
        aria-current={current ? "page" : undefined}
      >
        {icon && (
          <span className="msh-second-nav__icon" aria-hidden="true">
            {icon}
          </span>
        )}
        {children}
      </a>
    </li>
  );
}
