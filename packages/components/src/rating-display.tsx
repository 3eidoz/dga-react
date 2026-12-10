import { cx } from "./cx.js";
import { Star, type RatingSize, type RatingTone } from "./rating-star.js";

export interface RatingDisplayProps {
  /** From 0 to `max`, in steps of 0.5. Other values are rounded to the nearest half. */
  value: number;
  max?: number;
  /** The whole value in words, in the page language, for example "4.5 out of 5". */
  label: string;
  size?: RatingSize;
  tone?: RatingTone;
  className?: string;
}

/** A read-only rating as one image with a text label. Supports half stars. No client code. */
export function RatingDisplay({
  value,
  max = 5,
  label,
  size = "md",
  tone = "default",
  className,
}: RatingDisplayProps) {
  const clamped = Math.min(Math.max(Math.round(value * 2) / 2, 0), max);
  return (
    <span
      role="img"
      aria-label={label}
      className={cx("msh-rating-display", className)}
      data-size={size}
      data-tone={tone}
    >
      {Array.from({ length: max }, (_, i) => {
        const amount = Math.min(Math.max(clamped - i, 0), 1);
        return (
          <span key={i} className="msh-rating-display__star" aria-hidden="true">
            <Star />
            {amount > 0 && (
              <span className="msh-rating-display__fill" data-half={amount === 0.5 ? "" : undefined}>
                <Star />
              </span>
            )}
          </span>
        );
      })}
    </span>
  );
}
