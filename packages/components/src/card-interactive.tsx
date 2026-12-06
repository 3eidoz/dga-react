"use client";

import type { ReactNode } from "react";
import {
  Button,
  Disclosure,
  DisclosurePanel,
  type CheckboxFieldProps,
  type DisclosureProps,
} from "react-aria-components";
import type { CardEffect } from "./card.js";
import { Checkbox } from "./checkbox.js";
import { cx } from "./cx.js";

/*
 * The expandable and selectable Card types. They are separate components, not props on `Card`, because they
 * need client state and `Card` stays a React Server Component.
 */

export interface ExpandableCardProps extends Omit<
  DisclosureProps,
  "children" | "className" | "style" | "render" | "id"
> {
  effect?: CardEffect;
  /** Accessible name of the toggle button, for example "Show details". The state is announced by `aria-expanded`. */
  toggleLabel: string;
  /** What the card reveals. Rendered after the toggle row, so the toggle comes first in reading and Tab order. */
  details: ReactNode;
  /** Visible content: `CardIcon`, `CardContent`, `CardTags` and so on. */
  children: ReactNode;
  /** Extra buttons or links placed before the toggle. */
  actions?: ReactNode;
  className?: string;
}

export function ExpandableCard({
  effect = "shadow",
  toggleLabel,
  details,
  children,
  actions,
  className,
  ...props
}: ExpandableCardProps) {
  return (
    <Disclosure {...props} className={cx("msh-card", "msh-card--expandable", className)} data-effect={effect}>
      {children}
      <div className="msh-card__actions">
        {actions}
        <Button slot="trigger" className="msh-card__toggle" aria-label={toggleLabel}>
          <svg
            className="msh-card__chevron"
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
            focusable="false"
          >
            <path d="M6 9l6 6 6-6" />
          </svg>
        </Button>
      </div>
      <DisclosurePanel className="msh-card__panel">{details}</DisclosurePanel>
    </Disclosure>
  );
}

export interface SelectableCardProps extends Omit<
  CheckboxFieldProps,
  "children" | "className" | "style" | "inputRef" | "render"
> {
  effect?: CardEffect;
  /** The checkbox label. It is plain text, not a heading: a heading cannot live inside a label. */
  title: ReactNode;
  /** Supporting text, linked to the checkbox as its description. */
  description?: ReactNode;
  /** Optional `CardIcon` or `CardMedia`, shown above the title. Keep interactive content out of it. */
  children?: ReactNode;
  className?: string;
}

/**
 * A card that is one checkbox. The whole card is the click target (a stretched label), the title is the
 * accessible name and the description is read with it.
 */
export function SelectableCard({
  effect = "shadow",
  title,
  description,
  children,
  className,
  ...props
}: SelectableCardProps) {
  return (
    // No selected or disabled attribute here: an uncontrolled checkbox keeps its own state, so the CSS reads it
    // from the input with :has().
    <div className={cx("msh-card", "msh-card--selectable", className)} data-effect={effect}>
      {children}
      <Checkbox {...props} description={description} className="msh-card__select">
        {title}
      </Checkbox>
    </div>
  );
}
