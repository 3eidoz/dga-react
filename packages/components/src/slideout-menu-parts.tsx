import { useId, type ReactNode } from "react";
import { Children } from "react";
import { cx } from "./cx.js";
import { safeUrl } from "./safe-url.js";

export interface SlideoutMenuGroupProps {
  /** The group label. It names the group for screen readers. */
  label: string;
  /** `SlideoutMenuItem` elements. Each becomes a list item. */
  children: ReactNode;
  className?: string;
}

export function SlideoutMenuGroup({ label, children, className }: SlideoutMenuGroupProps) {
  const labelId = useId();
  return (
    <div role="group" aria-labelledby={labelId} className={cx("msh-slideout__group", className)}>
      <p id={labelId} className="msh-slideout__group-label">
        {label}
      </p>
      <ul className="msh-slideout__list">
        {Children.toArray(children).map((child, i) => (
          <li key={i}>{child}</li>
        ))}
      </ul>
    </div>
  );
}

interface ItemBase {
  children: string;
  /** Optional 24px icon at the start. Decorative: hidden from assistive technology. */
  icon?: ReactNode;
  /** Optional text or tag at the end, such as a shortcut or a count. */
  trail?: ReactNode;
  disabled?: boolean;
  className?: string;
}

export type SlideoutMenuItemProps = ItemBase &
  (
    | {
        /** Link mode: navigates. */
        href: string;
        onClick?: never;
      }
    | {
        /** Button mode: runs an action. */
        onClick: () => void;
        href?: never;
      }
  );

/** A row that is a link when given `href` and a button when given `onClick`. Not `role="menu"` (ADR 0009). */
export function SlideoutMenuItem({
  children,
  icon,
  trail,
  disabled,
  className,
  href,
  onClick,
}: SlideoutMenuItemProps) {
  const body = (
    <>
      {icon && (
        <span className="msh-slideout__item-icon" aria-hidden="true">
          {icon}
        </span>
      )}
      <span className="msh-slideout__item-label">{children}</span>
      {trail && <span className="msh-slideout__trail">{trail}</span>}
    </>
  );
  const classes = cx("msh-slideout__item", className);
  if (href !== undefined && !disabled) {
    return (
      <a className={classes} href={safeUrl(href)}>
        {body}
      </a>
    );
  }
  return (
    <button type="button" className={classes} disabled={disabled} onClick={onClick}>
      {body}
    </button>
  );
}
