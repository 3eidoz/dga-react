export type RatingSize = "lg" | "md" | "sm";
export type RatingTone = "default" | "brand";

// Original placeholder glyph. The DGA icon set is not redistributed.
const starPath = "M12 2.5l2.9 6.1 6.6.8-4.9 4.6 1.3 6.6L12 17.3l-5.9 3.3 1.3-6.6-4.9-4.6 6.6-.8z";

export function Star() {
  return (
    <svg className="msh-rating__glyph" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path d={starPath} strokeLinejoin="round" />
    </svg>
  );
}
