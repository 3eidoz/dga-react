"use client";

import type { DOMAttributes, ReactElement, ReactNode } from "react";
import {
  Header,
  Menu,
  MenuItem,
  MenuSection,
  MenuTrigger,
  Popover,
  Pressable,
  Text,
  type MenuItemProps,
  type MenuProps,
  type MenuTriggerProps,
} from "react-aria-components";
import { cx } from "./cx.js";
import { useOverlayContainer } from "./provider.js";

export interface DropdownMenuProps
  extends
    Omit<MenuTriggerProps, "children" | "trigger">,
    Pick<
      MenuProps<object>,
      | "onAction"
      | "selectionMode"
      | "selectedKeys"
      | "defaultSelectedKeys"
      | "onSelectionChange"
      | "disabledKeys"
      | "disallowEmptySelection"
      | "aria-label"
    > {
  /**
   * Opens the menu. A focusable element that forwards its ref, such as `Button` (Figma "Button-menu": add a
   * chevron as `endIcon`). It gets `aria-haspopup` and `aria-expanded`, and names the menu.
   */
  trigger: ReactElement;
  /** `DropdownMenuItem` or `DropdownMenuSection` elements. */
  children: ReactNode;
  /** Logical: `start` and `end` align the menu with that edge of the trigger. */
  placement?: "bottom start" | "bottom end" | "top start" | "top end";
  className?: string;
}

export function DropdownMenu({
  trigger,
  children,
  placement = "bottom start",
  className,
  onAction,
  selectionMode,
  selectedKeys,
  defaultSelectedKeys,
  onSelectionChange,
  disabledKeys,
  disallowEmptySelection,
  "aria-label": ariaLabel,
  ...triggerProps
}: DropdownMenuProps) {
  const overlayContainer = useOverlayContainer();
  return (
    <MenuTrigger {...triggerProps}>
      {/* Typed for DOM elements only; Pressable merges props and a ref into any child, and ours forward both. */}
      <Pressable>{trigger as ReactElement<DOMAttributes<Element>, string>}</Pressable>
      <Popover
        className="msh-popover msh-menu-popover"
        placement={placement}
        UNSTABLE_portalContainer={overlayContainer}
      >
        <Menu
          className={cx("msh-menu", className)}
          aria-label={ariaLabel}
          {...{
            onAction,
            selectionMode,
            selectedKeys,
            defaultSelectedKeys,
            onSelectionChange,
            disabledKeys,
            disallowEmptySelection,
          }}
        >
          {children}
        </Menu>
      </Popover>
    </MenuTrigger>
  );
}

export interface DropdownMenuItemProps extends Omit<
  MenuItemProps,
  "children" | "className" | "style" | "render" | "id" | "textValue"
> {
  /** Reported to `onAction` and used for selection. */
  id: string;
  /** Plain text, also used for type-ahead. */
  children: string;
  /** Optional 24px icon at the start. Decorative: hidden from assistive technology. */
  icon?: ReactNode;
  /**
   * Optional text or tag at the end, for example a shortcut or a count. Announced as the item's description.
   * Figma also shows a button and a switch here; a control inside a menu item is not accessible, so use a
   * separate control instead.
   */
  trail?: ReactNode;
  className?: string;
}

export function DropdownMenuItem({ id, children, icon, trail, className, ...props }: DropdownMenuItemProps) {
  return (
    <MenuItem {...props} id={id} textValue={children} className={cx("msh-menu__item", className)}>
      {icon && (
        <span className="msh-menu__icon" aria-hidden="true">
          {icon}
        </span>
      )}
      <Text slot="label" className="msh-menu__label-text">
        {children}
      </Text>
      {trail && (
        <Text slot="description" className="msh-menu__trail">
          {trail}
        </Text>
      )}
    </MenuItem>
  );
}

export interface DropdownMenuSectionProps {
  /** The group label. It names the group for screen readers. */
  title: string;
  children: ReactNode;
  className?: string;
}

export function DropdownMenuSection({ title, children, className }: DropdownMenuSectionProps) {
  return (
    <MenuSection className={cx("msh-menu__section", className)}>
      <Header className="msh-menu__label">{title}</Header>
      {children}
    </MenuSection>
  );
}
