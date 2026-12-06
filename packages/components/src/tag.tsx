// No "use client": a Tag has no state or handlers, so it renders as a React Server Component.
import { forwardRef, type HTMLAttributes, type ReactNode } from "react";
import { cx } from "./cx.js";

export type TagTone = "neutral" | "success" | "danger" | "warning" | "info" | "on-color";
export type TagSize = "md" | "sm" | "xs";

type Content =
  | {
      children: ReactNode;
      /** Decorative icon before the text. Hidden from assistive technology. */
      startIcon?: ReactNode;
      /** Decorative icon after the text. Hidden from assistive technology. */
      endIcon?: ReactNode;
      icon?: never;
      label?: never;
    }
  | {
      /** Icon-only tag. Needs a text label because an icon alone has no accessible name. */
      icon: ReactNode;
      /** Read by screen readers and hidden visually, for example "Approved". */
      label: string;
      children?: never;
      startIcon?: never;
      endIcon?: never;
    };

export type TagProps = Omit<HTMLAttributes<HTMLSpanElement>, "children"> &
  Content & {
    tone?: TagTone;
    size?: TagSize;
    /** Transparent fill with a stronger border. */
    outline?: boolean;
    /** Pill shape. */
    rounded?: boolean;
  };

/**
 * A static label for a status or category. It is not interactive: a removable or clickable tag is a
 * different component (the DGA "interactive tags"). `on-color` is for dark or brand backgrounds only.
 */
export const Tag = forwardRef<HTMLSpanElement, TagProps>(function Tag(
  {
    tone = "neutral",
    size = "md",
    outline = false,
    rounded = false,
    startIcon,
    endIcon,
    icon,
    label,
    className,
    children,
    ...props
  },
  ref,
) {
  const iconOnly = icon != null;
  return (
    <span
      {...props}
      ref={ref}
      className={cx("msh-tag", className)}
      data-tone={tone}
      data-size={size}
      data-outline={outline || undefined}
      data-rounded={rounded || undefined}
      data-icon-only={iconOnly || undefined}
    >
      {iconOnly ? (
        <>
          <span className="msh-tag__icon" aria-hidden="true">
            {icon}
          </span>
          <span className="msh-visually-hidden">{label}</span>
        </>
      ) : (
        <>
          {startIcon != null && (
            <span className="msh-tag__icon" aria-hidden="true">
              {startIcon}
            </span>
          )}
          <span className="msh-tag__text">{children}</span>
          {endIcon != null && (
            <span className="msh-tag__icon" aria-hidden="true">
              {endIcon}
            </span>
          )}
        </>
      )}
    </span>
  );
});
