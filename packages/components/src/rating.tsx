"use client";

import { forwardRef, useRef, useState, type ReactNode } from "react";
import {
  RadioButton,
  RadioField,
  RadioGroup as AriaRadioGroup,
  type RadioGroupProps as AriaRadioGroupProps,
} from "react-aria-components";
import { cx } from "./cx.js";
import { FieldLabel } from "./field-parts.js";
import { useTabStop } from "./use-tab-stop.js";

import { Star, type RatingSize, type RatingTone } from "./rating-star.js";

export interface RatingProps extends Omit<
  AriaRadioGroupProps,
  "children" | "className" | "style" | "render" | "value" | "defaultValue" | "onChange" | "orientation"
> {
  /** The group's visible name. Without it, pass `aria-label`. */
  label?: ReactNode;
  /** Number of stars. Default 5. */
  max?: number;
  value?: number | null;
  defaultValue?: number | null;
  onChange?: (value: number) => void;
  /**
   * The accessible name of one star, in the page language, with `{value}` and `{max}` placeholders, for example
   * "{value} of {max}". It is a string, not a function, so `Rating` can be used from a Server Component page.
   */
  starLabel: string;
  size?: RatingSize;
  tone?: RatingTone;
  className?: string;
}

/**
 * A whole-value rating input: a group of radio buttons drawn as stars (ADR 0017). To show an average or a half
 * value, use `RatingDisplay`.
 */
export const Rating = forwardRef<HTMLDivElement, RatingProps>(function Rating(
  {
    label,
    max = 5,
    value,
    defaultValue = null,
    onChange,
    starLabel,
    size = "md",
    tone = "default",
    className,
    ...props
  },
  ref,
) {
  const [inner, setInner] = useState<number | null>(defaultValue);
  const [hovered, setHovered] = useState<number | null>(null);
  const items = useRef<HTMLDivElement>(null);
  useTabStop(items);
  const current = value === undefined ? inner : value;
  const shown = hovered ?? current ?? 0;
  return (
    <AriaRadioGroup
      {...props}
      ref={ref}
      orientation="horizontal"
      value={current === null ? null : String(current)}
      onChange={(next) => {
        const n = Number(next);
        setInner(n);
        onChange?.(n);
      }}
      className={cx("msh-rating", className)}
      data-size={size}
      data-tone={tone}
    >
      {label && <FieldLabel isRequired={props.isRequired}>{label}</FieldLabel>}
      <div ref={items} className="msh-rating__items" onPointerLeave={() => setHovered(null)}>
        {Array.from({ length: max }, (_, i) => i + 1).map((n) => (
          <RadioField
            key={n}
            value={String(n)}
            aria-label={starLabel.replace("{value}", String(n)).replace("{max}", String(max))}
            className="msh-rating__item"
            onPointerEnter={(event) => {
              if (event.pointerType === "mouse") setHovered(n);
            }}
          >
            <RadioButton className="msh-rating__star" data-filled={n <= shown ? "" : undefined}>
              <Star />
            </RadioButton>
          </RadioField>
        ))}
      </div>
    </AriaRadioGroup>
  );
});
