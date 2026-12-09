"use client";

import type { DOMAttributes, ReactElement, ReactNode } from "react";
import { Dialog, DialogTrigger, Modal, ModalOverlay, Pressable } from "react-aria-components";
import { Button } from "./button.js";
import { cx } from "./cx.js";
import { NavigationDrawerNav, type NavigationDrawerTone } from "./navigation-drawer-nav.js";
import { useOverlayContainer } from "./provider.js";

export interface NavigationDrawerProps {
  /** Names the dialog, for example "Site menu". */
  label: string;
  /** Names the navigation landmark inside it, for example "Site". Use a different text from `label`. */
  navLabel: string;
  /** Accessible name of the close button, in the page language. */
  closeLabel: string;
  tone?: NavigationDrawerTone;
  /** The 72px header, usually the logo. */
  header?: ReactNode;
  /** `NavigationDrawerLink`, `NavigationDrawerGroup` and `NavigationDrawerDivider` elements. */
  children: ReactNode;
  /**
   * Opens the drawer on press; focus returns to it on close. A focusable element that forwards its ref, such as
   * `Button`. Without it, control the drawer with `isOpen` and `onOpenChange`.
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
 * A modal dialog that slides in from the start edge (left in LTR, right in RTL) and holds a navigation. Escape or
 * a press on the scrim closes it; focus is trapped inside and returns to the trigger (ADR 0006 and 0008).
 */
export function NavigationDrawer({
  label,
  navLabel,
  closeLabel,
  tone = "white",
  header,
  children,
  trigger,
  isOpen,
  defaultOpen,
  onOpenChange,
  className,
}: NavigationDrawerProps) {
  const overlayContainer = useOverlayContainer();
  const openState = { isOpen, defaultOpen, onOpenChange };
  const overlay = (
    <ModalOverlay
      {...(trigger ? {} : openState)}
      className="msh-nav-drawer-overlay"
      isDismissable
      UNSTABLE_portalContainer={overlayContainer}
    >
      <Modal className={cx("msh-nav-drawer-modal", className)}>
        <Dialog className="msh-nav-drawer-dialog" aria-label={label}>
          {({ close }) => (
            <NavigationDrawerNav
              label={navLabel}
              tone={tone}
              header={header}
              headerActions={
                <Button
                  variant="transparent"
                  size="md"
                  onColor={tone === "green"}
                  icon={<CloseIcon />}
                  label={closeLabel}
                  onClick={close}
                />
              }
            >
              {children}
            </NavigationDrawerNav>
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
