import { forwardRef, type AnchorHTMLAttributes } from "react";
import { cx } from "./cx.js";
import { safeUrl } from "./safe-url.js";

export type LinkVariant = "primary" | "neutral" | "on-color";

export interface LinkProps extends AnchorHTMLAttributes<HTMLAnchorElement> {
  href: string;
  variant?: LinkVariant;
  /** Inherits the surrounding text size when omitted. */
  size?: "md" | "sm";
  /**
   * Removes the resting underline. Use only where the link is not surrounded by other text,
   * because colour alone does not identify a link (WCAG 1.4.1).
   */
  standalone?: boolean;
}

export const Link = forwardRef<HTMLAnchorElement, LinkProps>(function Link(
  { href, variant = "primary", size, standalone = false, target, rel, className, ...props },
  ref,
) {
  const url = safeUrl(href);
  return (
    <a
      {...props}
      ref={ref}
      // A rejected URL leaves an inert anchor: the text stays readable and nothing can run.
      href={url}
      data-blocked={url === undefined ? "" : undefined}
      target={target}
      rel={target?.toLowerCase() === "_blank" ? withTokens(rel, "noopener", "noreferrer") : rel}
      className={cx("msh-link", className)}
      data-variant={variant}
      data-size={size}
      data-standalone={standalone ? "" : undefined}
    />
  );
});

function withTokens(rel: string | undefined, ...required: string[]) {
  return [...new Set([...(rel?.split(/\s+/).filter(Boolean) ?? []), ...required])].join(" ");
}
