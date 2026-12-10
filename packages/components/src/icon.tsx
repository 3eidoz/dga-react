import type { CSSProperties } from "react";
import { cx } from "./cx.js";

/** The data of one icon. `@mashrabiya-ui/assets/icons/<style>/<name>` exports this shape. */
export interface IconData {
  readonly width: number;
  readonly height: number;
  readonly directional?: boolean;
  readonly paths: readonly {
    readonly d: string;
    readonly evenodd?: boolean;
    readonly fill?: string;
    readonly opacity?: number;
  }[];
}

export interface IconProps {
  icon: IconData;
  /**
   * The icon's meaning in words, in the page language. Give it when the icon carries information on its own, such as
   * an icon-only button's content. Leave it out for a decorative icon, which is then hidden from assistive technology.
   */
  label?: string;
  /** CSS length or number of pixels. Default: 1.5rem. */
  size?: number | string;
  /**
   * Mirror the icon in right-to-left pages. `"auto"` (default) follows the icon's own `directional` flag, `true`
   * always mirrors it and `false` never does. Icons that show a real-world thing (a clock, a logo) must not mirror.
   */
  mirror?: boolean | "auto";
  className?: string;
}

/** Draws an exported icon as inline SVG. Monochrome icons follow the text color. Works in Server Components. */
export function Icon({ icon, label, size, mirror = "auto", className }: IconProps) {
  const flips = mirror === "auto" ? Boolean(icon.directional) : mirror;
  const style =
    size === undefined
      ? undefined
      : ({ "--msh-icon-size": typeof size === "number" ? `${size}px` : size } as CSSProperties);
  return (
    <svg
      className={cx("msh-icon", className)}
      style={style}
      viewBox={`0 0 ${icon.width} ${icon.height}`}
      fill="currentColor"
      data-mirror={flips ? "" : undefined}
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      focusable="false"
    >
      {icon.paths.map((p, i) => (
        <path
          key={i}
          d={p.d}
          fill={p.fill}
          fillRule={p.evenodd ? "evenodd" : undefined}
          clipRule={p.evenodd ? "evenodd" : undefined}
          opacity={p.opacity}
        />
      ))}
    </svg>
  );
}
