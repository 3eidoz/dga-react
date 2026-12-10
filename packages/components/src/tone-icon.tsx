export type ToneIconTone = "info" | "success" | "warning" | "danger" | "neutral";

// Original placeholder glyphs. The DGA icon set is not redistributed.
const glyphs: Record<ToneIconTone, string> = {
  info: "M12 11v6M12 7.5v.01",
  neutral: "M12 11v6M12 7.5v.01",
  success: "M7 12.5l3.5 3.5L17 9",
  warning: "M12 7v6M12 16.5v.01",
  danger: "M8.5 8.5l7 7M15.5 8.5l-7 7",
};

/** A 24px stroke glyph. Decorative: the caller names the tone for assistive technology. */
export function Glyph({ d }: { d: string }) {
  return (
    <svg
      width="24"
      height="24"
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
}

export function ToneIcon({ tone }: { tone: ToneIconTone }) {
  return <Glyph d={glyphs[tone]} />;
}

export const closeGlyph = "M7 7l10 10M17 7L7 17";
