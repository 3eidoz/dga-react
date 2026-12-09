"use client";

import type { DOMAttributes, ReactElement, ReactNode } from "react";
import { Dialog, DialogTrigger, Heading, Modal, ModalOverlay, Pressable } from "react-aria-components";
import { Button } from "./button.js";
import { cx } from "./cx.js";
import { useOverlayContainer } from "./provider.js";

type WithClose = ReactNode | ((close: () => void) => ReactNode);
const render = (node: WithClose | undefined, close: () => void) =>
  typeof node === "function" ? node(close) : node;

export interface SlideoutMenuProps {
  /** Names the dialog (`aria-labelledby`). */
  title: string;
  /** Optional line under the title. */
  description?: string;
  /** Optional 16px icon in a 32px circle. Decorative: hidden from assistive technology. */
  icon?: ReactNode;
  /** Accessible name of the close button, in the page language. */
  closeLabel: string;
  /** Figma Background Color. */
  tone?: "white" | "gray";
  /** Buttons above the groups, for example Cancel and Apply. A function receives `close`. */
  actions?: WithClose;
  /** `SlideoutMenuGroup` elements. A function receives `close`, so an item can close the panel. */
  children: WithClose;
  /**
   * Opens the panel on press; focus returns to it on close. A focusable element that forwards its ref, such as
   * `Button`. Without it, control the panel with `isOpen` and `onOpenChange`.
   */
  trigger?: ReactElement;
  isOpen?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (isOpen: boolean) => void;
  className?: string;
}

const CloseIcon = () => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    aria-hidden="true"
    focusable="false"
  >
    <path d="M7 7l10 10M17 7L7 17" />
  </svg>
);

/**
 * A side panel of grouped actions that slides in from the start edge (right in RTL). A modal dialog: focus is
 * trapped, Escape or a press on the scrim closes it, and focus returns to the trigger (ADR 0006 and 0008).
 * For site navigation use `NavigationDrawer` instead.
 */
export function SlideoutMenu({
  title,
  description,
  icon,
  closeLabel,
  tone = "white",
  actions,
  children,
  trigger,
  isOpen,
  defaultOpen,
  onOpenChange,
  className,
}: SlideoutMenuProps) {
  const overlayContainer = useOverlayContainer();
  const openState = { isOpen, defaultOpen, onOpenChange };
  const overlay = (
    <ModalOverlay
      {...(trigger ? {} : openState)}
      className="msh-slideout-overlay"
      isDismissable
      UNSTABLE_portalContainer={overlayContainer}
    >
      <Modal className={cx("msh-slideout", className)} data-tone={tone}>
        <Dialog className="msh-slideout__dialog">
          {({ close }) => (
            <>
              <div className="msh-slideout__header">
                {icon && (
                  <span className="msh-slideout__icon" aria-hidden="true">
                    {icon}
                  </span>
                )}
                <div className="msh-slideout__heading">
                  <Heading slot="title" className="msh-slideout__title">
                    {title}
                  </Heading>
                  {description && <p className="msh-slideout__description">{description}</p>}
                </div>
                <Button
                  variant="transparent"
                  size="md"
                  icon={<CloseIcon />}
                  label={closeLabel}
                  onClick={close}
                />
              </div>
              <div className="msh-slideout__body">
                {actions && <div className="msh-slideout__actions">{render(actions, close)}</div>}
                {render(children, close)}
              </div>
            </>
          )}
        </Dialog>
      </Modal>
    </ModalOverlay>
  );
  if (!trigger) return overlay;
  return (
    <DialogTrigger {...openState}>
      {/* Typed for DOM elements only; Pressable merges props and a ref into any child, and ours forward both. */}
      <Pressable>{trigger as ReactElement<DOMAttributes<Element>, string>}</Pressable>
      {overlay}
    </DialogTrigger>
  );
}
