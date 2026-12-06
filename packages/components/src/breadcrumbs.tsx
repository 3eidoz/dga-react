"use client";

import {
  Children,
  createContext,
  isValidElement,
  useContext,
  useRef,
  useState,
  type ComponentPropsWithoutRef,
  type ReactNode,
} from "react";
import { cx } from "./cx.js";
import { Link, type LinkProps } from "./link.js";

const CurrentContext = createContext(false);

export interface BreadcrumbsProps extends Omit<ComponentPropsWithoutRef<"nav">, "aria-label" | "children"> {
  /** Accessible name of the navigation landmark, for example "Breadcrumb". */
  label: string;
  /** `BreadcrumbItem` elements. The last one is the current page. */
  children: ReactNode;
  /**
   * Longest trail shown before the middle items fold behind a "…" button. Default 5. A trail only folds
   * when `expandLabel` is given.
   */
  maxItems?: number;
  /** Accessible name of the "…" button, for example "Show all pages". Enables folding. */
  expandLabel?: string;
}

/**
 * A trail of the pages above the current one. Renders `nav > ol > li`. Folding reveals the full trail in
 * place and moves focus to the first revealed link; the DGA design also shows a menu for the folded items,
 * which this does not.
 */
export function Breadcrumbs({
  label,
  children,
  maxItems = 5,
  expandLabel,
  className,
  ...props
}: BreadcrumbsProps) {
  const [expanded, setExpanded] = useState(false);
  const focusRevealed = useRef(false);
  const items = Children.toArray(children).filter(isValidElement);
  const limit = Math.max(3, maxItems);
  const folded = !expanded && expandLabel !== undefined && items.length > limit;
  const tail = limit - 2;

  const entries: { key: string; node: ReactNode; index: number | "more" }[] = items.map((item, i) => ({
    key: String(item.key ?? i),
    node: item,
    index: i,
  }));
  const shown = folded
    ? [entries[0]!, { key: "more", node: null, index: "more" as const }, ...entries.slice(-tail)]
    : entries;

  return (
    <nav {...props} aria-label={label} className={cx("msh-breadcrumbs", className)}>
      <ol className="msh-breadcrumbs__list">
        {shown.map((entry, position) => {
          const isLast = position === shown.length - 1;
          return (
            <li
              key={entry.key}
              className="msh-breadcrumbs__item"
              ref={(el) => {
                if (el && focusRevealed.current && entry.index === 1) {
                  focusRevealed.current = false;
                  el.querySelector<HTMLElement>("a[href]")?.focus();
                }
              }}
            >
              {entry.index === "more" ? (
                <button
                  type="button"
                  className="msh-breadcrumbs__more"
                  aria-label={expandLabel}
                  onClick={() => {
                    focusRevealed.current = true;
                    setExpanded(true);
                  }}
                >
                  <span aria-hidden="true">…</span>
                </button>
              ) : (
                <CurrentContext.Provider value={isLast}>{entry.node}</CurrentContext.Provider>
              )}
              {!isLast && <span className="msh-breadcrumbs__separator" aria-hidden="true" />}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

export interface BreadcrumbItemProps extends Omit<
  LinkProps,
  "variant" | "size" | "standalone" | "href" | "children"
> {
  /** Required for every page except the last. The last item is the current page and is not a link. */
  href?: string;
  children: ReactNode;
}

export function BreadcrumbItem({ href, children, className, ...props }: BreadcrumbItemProps) {
  const current = useContext(CurrentContext);
  if (current || href === undefined) {
    return (
      <span className={cx("msh-breadcrumbs__current", className)} aria-current={current ? "page" : undefined}>
        {children}
      </span>
    );
  }
  return (
    <Link {...props} href={href} variant="neutral" size="sm" standalone className={className}>
      {children}
    </Link>
  );
}
