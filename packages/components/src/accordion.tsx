"use client";

import type { ReactNode } from "react";
import {
  Button,
  Disclosure,
  DisclosureGroup,
  DisclosurePanel,
  Heading,
  type DisclosureGroupProps,
  type DisclosureProps,
} from "react-aria-components";
import { cx } from "./cx.js";

export type AccordionSize = "sm" | "md" | "lg";

export interface AccordionProps extends Omit<
  DisclosureGroupProps,
  "children" | "className" | "style" | "render"
> {
  /** `AccordionItem` elements. */
  children: ReactNode;
  size?: AccordionSize;
  /** Removes the inline padding so the list lines up with surrounding text. */
  flush?: boolean;
  /** Which side of the title the chevron sits on. */
  iconPosition?: "start" | "end";
  className?: string;
}

/**
 * A list of expandable sections. Only one is open at a time unless `allowsMultipleExpanded` is set.
 * `expandedKeys` and `defaultExpandedKeys` hold the item `id`s.
 */
export function Accordion({
  size = "md",
  flush = false,
  iconPosition = "end",
  className,
  ...props
}: AccordionProps) {
  return (
    <DisclosureGroup
      {...props}
      className={cx("msh-accordion", className)}
      data-size={size}
      data-flush={flush || undefined}
      data-icon={iconPosition}
    />
  );
}

export interface AccordionItemProps extends Omit<
  DisclosureProps,
  "children" | "className" | "style" | "render" | "id"
> {
  /** Identifies the item in `expandedKeys`. */
  id: string;
  /** The button label. Keep it short and descriptive. */
  title: ReactNode;
  /**
   * Heading level of the title. Required: it depends on where the accordion sits in the page outline,
   * which the component cannot know.
   */
  level: 2 | 3 | 4 | 5 | 6;
  /** The panel content. */
  children: ReactNode;
  className?: string;
}

export function AccordionItem({ title, level, children, className, ...props }: AccordionItemProps) {
  return (
    <Disclosure {...props} className={cx("msh-accordion__item", className)}>
      <Heading level={level} className="msh-accordion__heading">
        <Button slot="trigger" className="msh-accordion__trigger">
          <span className="msh-accordion__title">{title}</span>
          <span className="msh-accordion__chevron" aria-hidden="true" />
        </Button>
      </Heading>
      <DisclosurePanel className="msh-accordion__panel">
        <div className="msh-accordion__content">{children}</div>
      </DisclosurePanel>
    </Disclosure>
  );
}
