"use client";

import type { DOMAttributes, ReactElement, ReactNode } from "react";
import {
  Dialog,
  DialogTrigger,
  Heading,
  Modal as AriaModal,
  ModalOverlay,
  Pressable,
} from "react-aria-components";
import { Button } from "./button.js";
import { cx } from "./cx.js";
import { useOverlayContainer } from "./provider.js";

type WithClose = ReactNode | ((close: () => void) => ReactNode);

export interface ModalProps {
  /** Names the dialog (`aria-labelledby`). */
  title: ReactNode;
  /** Accessible name of the close button, in the page language. */
  closeLabel: string;
  /** The body. Plain text or any content. */
  children: WithClose;
  /** Optional 24px icon in a 40px circle. Decorative: hidden from assistive technology. */
  icon?: ReactNode;
  /** Buttons at the end: secondary then primary. A function receives `close`. */
  actions?: WithClose;
  /** One button at the start, for example "Learn more". */
  tertiaryAction?: WithClose;
  /** Figma "Center align". */
  align?: "start" | "center";
  /** Use `alertdialog` for confirmations that interrupt, such as a destructive action. */
  role?: "dialog" | "alertdialog";
  /** Close on a press outside the dialog. Escape always closes unless `isKeyboardDismissDisabled`. */
  isDismissable?: boolean;
  isKeyboardDismissDisabled?: boolean;
  /**
   * Opens the modal on press; focus returns to it on close. A focusable element that forwards its ref, such as
   * `Button`. Without it, control the modal with `isOpen` and `onOpenChange`.
   */
  trigger?: ReactElement;
  isOpen?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (isOpen: boolean) => void;
  className?: string;
}

const render = (node: WithClose | undefined, close: () => void) =>
  typeof node === "function" ? node(close) : node;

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

export function Modal({
  title,
  closeLabel,
  children,
  icon,
  actions,
  tertiaryAction,
  align = "start",
  role = "dialog",
  isDismissable = false,
  isKeyboardDismissDisabled,
  trigger,
  isOpen,
  defaultOpen,
  onOpenChange,
  className,
}: ModalProps) {
  const overlayContainer = useOverlayContainer();
  const openState = { isOpen, defaultOpen, onOpenChange };
  const overlay = (
    <ModalOverlay
      {...(trigger ? {} : openState)}
      className="msh-modal-overlay"
      isDismissable={isDismissable}
      isKeyboardDismissDisabled={isKeyboardDismissDisabled}
      UNSTABLE_portalContainer={overlayContainer}
    >
      <AriaModal className={cx("msh-modal", className)} data-align={align}>
        <Dialog className="msh-modal__dialog" role={role}>
          {({ close }) => (
            <>
              <div className="msh-modal__header">
                <div className="msh-modal__top">
                  {icon && (
                    <span className="msh-modal__icon" aria-hidden="true">
                      {icon}
                    </span>
                  )}
                  <Button
                    className="msh-modal__close"
                    variant="transparent"
                    size="md"
                    icon={<CloseIcon />}
                    label={closeLabel}
                    onClick={close}
                  />
                </div>
                <Heading slot="title" className="msh-modal__title">
                  {title}
                </Heading>
              </div>
              <div className="msh-modal__body">{render(children, close)}</div>
              {(actions || tertiaryAction) && (
                <div className="msh-modal__actions">
                  {tertiaryAction && render(tertiaryAction, close)}
                  {actions && <div className="msh-modal__actions-end">{render(actions, close)}</div>}
                </div>
              )}
            </>
          )}
        </Dialog>
      </AriaModal>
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
