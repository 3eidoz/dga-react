"use client";

import type { ReactNode } from "react";
import {
  Tab as AriaTab,
  TabList as AriaTabList,
  TabPanel as AriaTabPanel,
  Tabs as AriaTabs,
  type TabListProps as AriaTabListProps,
  type TabPanelProps as AriaTabPanelProps,
  type TabProps as AriaTabProps,
  type TabsProps as AriaTabsProps,
} from "react-aria-components";
import { cx } from "./cx.js";

export interface TabsProps extends Omit<AriaTabsProps, "className" | "style" | "render" | "children"> {
  /** Figma Small, Medium and Large (36, 44 and 52px tall horizontally). */
  size?: "sm" | "md" | "lg";
  /** A `TabList`, then one `TabPanel` per tab. */
  children: ReactNode;
  className?: string;
}

/**
 * Arrow keys move between tabs and select them (`keyboardActivation="manual"` waits for Enter or Space, for
 * panels that are slow to render). Arrows follow the reading direction.
 */
export function Tabs({ size = "md", orientation = "horizontal", className, children, ...props }: TabsProps) {
  return (
    <AriaTabs
      {...props}
      orientation={orientation}
      className={cx("msh-tabs", className)}
      data-size={size}
      data-orientation={orientation}
    >
      {children}
    </AriaTabs>
  );
}

export interface TabListProps extends Omit<
  AriaTabListProps<object>,
  "className" | "style" | "render" | "children" | "items"
> {
  /** Names the tab list when no visible heading does (`aria-label` or `aria-labelledby` is required). */
  "aria-label"?: string;
  "aria-labelledby"?: string;
  /** `Tab` elements. */
  children: ReactNode;
  className?: string;
}

export function TabList({ className, children, ...props }: TabListProps) {
  return (
    <AriaTabList {...props} className={cx("msh-tabs__list", className)}>
      {children}
    </AriaTabList>
  );
}

export interface TabProps extends Omit<AriaTabProps, "className" | "style" | "render" | "children" | "id"> {
  /** Matches the `id` of its `TabPanel`. */
  id: string;
  children: ReactNode;
  /** Optional 16px icon before the label. Decorative: hidden from assistive technology. */
  icon?: ReactNode;
  className?: string;
}

export function Tab({ className, icon, children, ...props }: TabProps) {
  return (
    <AriaTab {...props} className={cx("msh-tabs__tab", className)}>
      {icon && (
        <span className="msh-tabs__icon" aria-hidden="true">
          {icon}
        </span>
      )}
      {children}
    </AriaTab>
  );
}

export interface TabPanelProps extends Omit<AriaTabPanelProps, "className" | "style" | "render" | "id"> {
  id: string;
  children: ReactNode;
  className?: string;
}

/** Inactive panels are not rendered unless `shouldForceMount` is set (then they are hidden). */
export function TabPanel({ className, ...props }: TabPanelProps) {
  return <AriaTabPanel {...props} className={cx("msh-tabs__panel", className)} />;
}
