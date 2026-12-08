import type { AnchorHTMLAttributes } from "react";
import { cx } from "./cx.js";

export interface SkipLinkProps extends Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "href"> {
  /**
   * In-page target, for example `#main`. The target needs `tabIndex={-1}` unless it is focusable, or some browsers
   * scroll to it without moving focus.
   */
  href: `#${string}`;
  /** For example "Skip to main content", in the page language. */
  children: string;
}

/**
 * Community extension (COM-010): the DGA library has no skip link. Render it first in `body`. It stays out of sight
 * until it receives keyboard focus (WCAG 2.4.1).
 */
export function SkipLink({ className, ...props }: SkipLinkProps) {
  return <a {...props} className={cx("msh-skip-link", className)} />;
}
