import type { ReactNode } from "react";
import { Button } from "./button.js";
import { cx } from "./cx.js";
import { safeUrl } from "./safe-url.js";

type Navigation =
  | {
      /** Link mode: each page is a link, so it works without JavaScript and in server components. */
      getHref: (page: number) => string;
      onPageChange?: never;
    }
  | {
      /** Button mode, for client state. */
      onPageChange: (page: number) => void;
      getHref?: never;
    };

export type PaginationProps = Navigation & {
  /** 1-based current page. */
  page: number;
  totalPages: number;
  /** Names the navigation landmark, for example "Results pages". */
  label: string;
  previousLabel: string;
  nextLabel: string;
  /**
   * Accessible name of a page, given the visible number, for example `(text) => \`Page ${text}\``. Build it from
   * `text` so the name contains what is on screen (WCAG 2.5.3). Defaults to the visible number.
   */
  pageLabel?: (text: string, page: number) => string;
  /** Visible number, for example Arabic-Indic digits. Defaults to Western digits. */
  formatPage?: (page: number) => string;
  /** Pages shown on each side of the current one before an ellipsis. */
  siblings?: number;
  size?: "lg" | "md" | "sm";
  className?: string;
};

/** Page numbers to show, with `null` where a run of pages is collapsed. A gap of one page shows that page. */
export function paginationRange(page: number, totalPages: number, siblings = 1): (number | null)[] {
  const keep = new Set([1, totalPages]);
  for (let p = page - siblings; p <= page + siblings; p++) if (p >= 1 && p <= totalPages) keep.add(p);
  const sorted = [...keep].sort((a, b) => a - b);
  const out: (number | null)[] = [];
  for (const p of sorted) {
    const last = out.at(-1);
    if (typeof last === "number" && p - last === 2) out.push(last + 1);
    else if (typeof last === "number" && p - last > 2) out.push(null);
    out.push(p);
  }
  return out;
}

const Arrow = ({ d }: { d: string }) => (
  <svg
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

/** Native and server-safe. A `nav` landmark with a list of pages; the current page has `aria-current`. */
export function Pagination({
  page,
  totalPages,
  label,
  previousLabel,
  nextLabel,
  pageLabel,
  formatPage = String,
  siblings = 1,
  size = "lg",
  className,
  getHref,
  onPageChange,
}: PaginationProps) {
  const total = Math.max(1, Math.floor(totalPages));
  const current = Math.min(Math.max(1, Math.floor(page)), total);

  const step = (target: number, text: string, d: string, key: string): ReactNode => {
    const icon = (
      <span className="msh-pagination__arrow">
        <Arrow d={d} />
      </span>
    );
    const disabled = target < 1 || target > total;
    if (getHref && !disabled) {
      return (
        <a
          key={key}
          className="msh-button"
          data-variant="subtle"
          data-size={size}
          data-icon-only=""
          href={safeUrl(getHref(target))}
          rel={key}
        >
          <span className="msh-button__icon" aria-hidden="true">
            {icon}
          </span>
          <span className="msh-visually-hidden">{text}</span>
        </a>
      );
    }
    // At either end the control is a disabled button in both modes, so it is skipped by Tab and styled by Button.
    return (
      <Button
        key={key}
        variant="subtle"
        size={size}
        icon={icon}
        label={text}
        disabled={disabled}
        onClick={disabled ? undefined : () => onPageChange?.(target)}
      />
    );
  };

  return (
    <nav aria-label={label} className={cx("msh-pagination", className)} data-size={size}>
      <ul className="msh-pagination__list">
        <li>{step(current - 1, previousLabel, "M15 6l-6 6 6 6", "prev")}</li>
        {paginationRange(current, total, siblings).map((p, i) =>
          p === null ? (
            <li key={`gap-${i}`} aria-hidden="true">
              <span className="msh-pagination__ellipsis">…</span>
            </li>
          ) : (
            <li key={p}>
              {getHref ? (
                <a
                  className="msh-pagination__page"
                  href={safeUrl(getHref(p))}
                  aria-current={p === current ? "page" : undefined}
                  aria-label={pageLabel?.(formatPage(p), p)}
                >
                  {formatPage(p)}
                </a>
              ) : (
                <button
                  type="button"
                  className="msh-pagination__page"
                  aria-current={p === current ? "page" : undefined}
                  aria-label={pageLabel?.(formatPage(p), p)}
                  onClick={() => onPageChange?.(p)}
                >
                  {formatPage(p)}
                </button>
              )}
            </li>
          ),
        )}
        <li>{step(current + 1, nextLabel, "M9 6l6 6-6 6", "next")}</li>
      </ul>
    </nav>
  );
}
