"use client";

import { useEffect, useState } from "react";
import { TableOfContents, type TableOfContentsProps } from "./table-of-contents.js";

export interface TableOfContentsSpyProps extends Omit<TableOfContentsProps, "currentHref"> {
  /**
   * Distance from the top of the viewport at which a heading counts as reached, for example the height of a sticky
   * header. Defaults to 0.
   */
  offset?: number;
}

/**
 * Client island: marks the section whose heading was passed last. It does not move focus or scroll; the links stay
 * plain in-page links, so the server-rendered markup works before it hydrates.
 */
export function TableOfContentsSpy({ offset = 0, items, ...props }: TableOfContentsSpyProps) {
  const [current, setCurrent] = useState<string | undefined>(items[0]?.href);
  const ids = items.map((i) => i.href.slice(1)).join(" ");

  useEffect(() => {
    const targets = ids
      .split(" ")
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null);
    if (targets.length === 0) return;
    const update = () => {
      // The last heading at or above the line; the first one if none has been passed yet.
      let active = targets[0]!;
      for (const el of targets) if (el.getBoundingClientRect().top - offset <= 1) active = el;
      setCurrent(`#${active.id}`);
    };
    update();
    // Without IntersectionObserver the first section stays marked, as in the server markup.
    if (typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(update, { rootMargin: `${-offset}px 0px 0px 0px` });
    for (const el of targets) observer.observe(el);
    return () => observer.disconnect();
  }, [ids, offset]);

  return <TableOfContents {...props} items={items} currentHref={current} />;
}
