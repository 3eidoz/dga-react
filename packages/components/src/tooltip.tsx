"use client";

import type { DOMAttributes, ReactElement, ReactNode } from "react";
import {
  Focusable,
  OverlayArrow,
  Tooltip as AriaTooltip,
  TooltipTrigger,
  type TooltipTriggerComponentProps,
} from "react-aria-components";
import { cx } from "./cx.js";
import { useOverlayContainer } from "./provider.js";

export type TooltipPlacement = "top" | "bottom" | "start" | "end";

export interface TooltipProps extends Omit<TooltipTriggerComponentProps, "children" | "trigger"> {
  /**
   * One focusable element that forwards its ref, such as `Button`. The tooltip shows on hover and keyboard focus
   * and describes it (`aria-describedby`). It is not announced on touch, so never put essential information here.
   */
  children: ReactElement;
  /** Short supporting text, in the page language. */
  content: ReactNode;
  /** Optional heading line, semibold. */
  title?: ReactNode;
  /** Optional 18px icon at the start. Decorative: it is hidden from assistive technology. */
  icon?: ReactNode;
  /** Dark fill with light text. */
  inverted?: boolean;
  /** Logical: `start` and `end` follow the reading direction. Flips when there is no room. */
  placement?: TooltipPlacement;
  /** Figma "Beak placement: None" is `showArrow={false}`. */
  showArrow?: boolean;
  className?: string;
}

export function Tooltip({
  children,
  content,
  title,
  icon,
  inverted = false,
  placement = "top",
  showArrow = true,
  className,
  ...triggerProps
}: TooltipProps) {
  const overlayContainer = useOverlayContainer();
  return (
    <TooltipTrigger {...triggerProps}>
      {/* The type admits only DOM elements, but Focusable merges props and a ref into any child; ours forward both. */}
      <Focusable>{children as ReactElement<DOMAttributes<Element>, string>}</Focusable>
      <AriaTooltip
        className={cx("msh-popover", "msh-tooltip", className)}
        placement={placement}
        offset={showArrow ? 10 : 4}
        data-inverted={inverted || undefined}
        UNSTABLE_portalContainer={overlayContainer}
      >
        {showArrow && (
          <OverlayArrow className="msh-tooltip__arrow">
            <svg viewBox="0 0 28 6" aria-hidden="true">
              <path d="M0 0h28l-11.6 5.4a3 3 0 0 1-2.8 0z" />
            </svg>
          </OverlayArrow>
        )}
        {icon && (
          <span className="msh-tooltip__icon" aria-hidden="true">
            {icon}
          </span>
        )}
        <span className="msh-tooltip__body">
          {title && <span className="msh-tooltip__title">{title}</span>}
          <span className="msh-tooltip__text">{content}</span>
        </span>
      </AriaTooltip>
    </TooltipTrigger>
  );
}
