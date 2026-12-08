import type { ReactNode } from "react";
import { cx } from "./cx.js";

export interface TableOfContentsItem {
  /** In-page target, for example `#eligibility`. */
  href: `#${string}`;
  label: string;
  /** 1 for an H2, 2 for an H3, 3 for an H4. A level deeper than the previous item plus one is clamped. */
  level?: 1 | 2 | 3;
}

export interface TableOfContentsProps {
  items: TableOfContentsItem[];
  /** Names the navigation landmark, for example "On this page". Shown above the title. */
  label: string;
  /** Optional page name under the label. */
  title?: ReactNode;
  /** The `href` of the section being read. Marked with `aria-current="location"`. */
  currentHref?: string;
  className?: string;
}

interface Node extends TableOfContentsItem {
  children: Node[];
}

function tree(items: TableOfContentsItem[]): Node[] {
  const root: Node[] = [];
  const stack: Node[] = [];
  for (const item of items) {
    const level = Math.min(item.level ?? 1, stack.length + 1);
    const node: Node = { ...item, level: level as 1 | 2 | 3, children: [] };
    stack.length = level - 1;
    (stack.at(-1)?.children ?? root).push(node);
    stack.push(node);
  }
  return root;
}

function List({ nodes, current }: { nodes: Node[]; current?: string }) {
  return (
    <ul className="msh-toc__list">
      {nodes.map((n) => (
        <li key={n.href}>
          <a
            className="msh-toc__link"
            href={n.href}
            aria-current={n.href === current ? "location" : undefined}
          >
            {n.label}
          </a>
          {n.children.length > 0 && <List nodes={n.children} current={current} />}
        </li>
      ))}
    </ul>
  );
}

/**
 * Native and server-safe. Pass `currentHref` yourself, or use `TableOfContentsSpy` to follow the scroll position.
 */
export function TableOfContents({ items, label, title, currentHref, className }: TableOfContentsProps) {
  return (
    <nav aria-label={label} className={cx("msh-toc", className)}>
      <div className="msh-toc__header">
        <p className="msh-toc__eyebrow" aria-hidden="true">
          {label}
        </p>
        {title && <p className="msh-toc__title">{title}</p>}
      </div>
      <List nodes={tree(items)} current={currentHref} />
    </nav>
  );
}
