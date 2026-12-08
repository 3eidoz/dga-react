import { useId, type ReactNode } from "react";
import { cx } from "./cx.js";
import { NavigationHeaderToggle } from "./navigation-header-toggle.js";
import { safeUrl } from "./safe-url.js";

export interface NavigationHeaderProps {
  /** Names the navigation landmark, for example "Main". */
  label: string;
  /** Accessible name of the button that shows the links below 960px, for example "Menu". */
  menuLabel: string;
  /** The site logo, usually a link home. It needs its own text alternative; the library ships none. */
  logo: ReactNode;
  /** `NavigationHeaderLink` elements. */
  children: ReactNode;
  /** Controls at the end, such as a language switch or sign in. Buttons or links. */
  actions?: ReactNode;
  /** Figma "Full-width": content spans the page instead of the 1664px container. */
  fullWidth?: boolean;
  className?: string;
}

/**
 * Renders `header` (the banner landmark at body level) with a labelled `nav`. Server-safe: only the small-screen
 * menu button is a client island, and without JavaScript the links stay visible and wrap.
 */
export function NavigationHeader({
  label,
  menuLabel,
  logo,
  children,
  actions,
  fullWidth = false,
  className,
}: NavigationHeaderProps) {
  const navId = useId();
  return (
    <header className={cx("msh-nav-header", className)} data-full-width={fullWidth || undefined}>
      <div className="msh-nav-header__content">
        <NavigationHeaderToggle label={menuLabel} controls={navId} />
        <div className="msh-nav-header__logo">{logo}</div>
        <nav id={navId} aria-label={label} className="msh-nav-header__nav">
          <ul className="msh-nav-header__list">{children}</ul>
        </nav>
        {actions && <div className="msh-nav-header__actions">{actions}</div>}
      </div>
    </header>
  );
}

export interface NavigationHeaderLinkProps {
  href: string;
  children: ReactNode;
  /** Marks the page the user is on (`aria-current="page"`). */
  current?: boolean;
  /** Optional 24px icon before the label. Decorative: hidden from assistive technology. */
  icon?: ReactNode;
  className?: string;
}

export function NavigationHeaderLink({
  href,
  children,
  current,
  icon,
  className,
}: NavigationHeaderLinkProps) {
  return (
    <li className="msh-nav-header__item">
      <a
        className={cx("msh-nav-header__link", className)}
        href={safeUrl(href)}
        aria-current={current ? "page" : undefined}
      >
        {icon && (
          <span className="msh-nav-header__icon" aria-hidden="true">
            {icon}
          </span>
        )}
        {children}
      </a>
    </li>
  );
}
