// No "use client": a Card is layout and markup only, so it renders as a React Server Component.
import { createElement, forwardRef, type HTMLAttributes } from "react";
import { cx } from "./cx.js";

export type CardEffect = "shadow" | "stroke" | "none";

export type CardProps = HTMLAttributes<HTMLDivElement> & {
  /** Elevation: a shadow (default), a 1px border, or neither. */
  effect?: CardEffect;
};

/**
 * A static container for related content (the DGA "default" card). Expandable and selectable cards are not
 * implemented. It has no role of its own: wrap it in a list item or pass `role` and a name when the page needs
 * it to be a landmark.
 */
export const Card = forwardRef<HTMLDivElement, CardProps>(function Card(
  { effect = "shadow", className, ...props },
  ref,
) {
  return <div {...props} ref={ref} className={cx("msh-card", className)} data-effect={effect} />;
});

export type CardTitleProps = HTMLAttributes<HTMLHeadingElement> & {
  /**
   * Heading level. Required: the right level depends on where the card sits in the page outline,
   * which the card cannot know.
   */
  level: 2 | 3 | 4 | 5 | 6;
};

export const CardTitle = forwardRef<HTMLHeadingElement, CardTitleProps>(function CardTitle(
  { level, className, ...props },
  ref,
) {
  return createElement(`h${level}`, { ...props, ref, className: cx("msh-card__title", className) });
});

function part(name: string, cls: string, decorative = false) {
  const Part = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement>>(function Part(
    { className, ...props },
    ref,
  ) {
    return <div aria-hidden={decorative || undefined} {...props} ref={ref} className={cx(cls, className)} />;
  });
  Part.displayName = name;
  return Part;
}

/** Wraps an image. Give the `img` its own `alt`; use `alt=""` when the image is decorative. */
export const CardMedia = part("CardMedia", "msh-card__media");
/** A decorative featured icon in a circle. Hidden from assistive technology: the title carries the meaning. */
export const CardIcon = part("CardIcon", "msh-card__icon", true);
/** Groups the title and the description. */
export const CardContent = part("CardContent", "msh-card__content");
/** A wrapping row of `Tag`s. */
export const CardTags = part("CardTags", "msh-card__tags");
/** A wrapping row of buttons or links. */
export const CardActions = part("CardActions", "msh-card__actions");
