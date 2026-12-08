"use client";

import { forwardRef, type ReactNode, type Ref } from "react";
import {
  Button,
  ListBox,
  ListBoxItem,
  Popover,
  Select,
  SelectValue,
  type ListBoxItemProps,
  type SelectProps,
} from "react-aria-components";
import { cx } from "./cx.js";
import { appearanceAttribute, FieldLabel, FieldMessages, type FieldAppearance } from "./field-parts.js";
import { useOverlayContainer } from "./provider.js";

export interface DropdownInputProps extends Omit<
  SelectProps,
  "children" | "className" | "style" | "render" | "placeholder" | "selectionMode"
> {
  label: ReactNode;
  /** Shown while nothing is selected. Required so that no untranslated default appears. */
  placeholder: string;
  description?: ReactNode;
  /** Shown when the field is invalid. Supply it in the page language. */
  errorMessage?: ReactNode;
  size?: "lg" | "md";
  appearance?: FieldAppearance;
  /** `DropdownItem` elements. */
  children: ReactNode;
  className?: string;
}

export const DropdownInput = forwardRef(function DropdownInput(
  {
    label,
    description,
    errorMessage,
    size = "lg",
    appearance = "outline",
    children,
    className,
    validationBehavior = "aria",
    ...props
  }: DropdownInputProps,
  ref: Ref<HTMLButtonElement>,
) {
  const overlayContainer = useOverlayContainer();
  return (
    <Select
      {...props}
      validationBehavior={validationBehavior}
      className={cx("msh-field", "msh-dropdown", className)}
      data-size={size}
      data-appearance={appearanceAttribute(appearance)}
    >
      <FieldLabel isRequired={props.isRequired}>{label}</FieldLabel>
      <Button ref={ref} className="msh-field__input msh-dropdown__trigger">
        <SelectValue className="msh-dropdown__value">
          {({ isPlaceholder, defaultChildren, selectedText }) =>
            isPlaceholder ? defaultChildren : selectedText
          }
        </SelectValue>
        <span className="msh-dropdown__chevron" aria-hidden="true" />
      </Button>
      <FieldMessages description={description} errorMessage={errorMessage} />
      <Popover className="msh-popover msh-dropdown__popover" UNSTABLE_portalContainer={overlayContainer}>
        <ListBox className="msh-dropdown__list">{children}</ListBox>
      </Popover>
    </Select>
  );
});

export interface DropdownItemProps extends Omit<
  ListBoxItemProps,
  "children" | "className" | "style" | "render" | "id" | "textValue"
> {
  /** The value reported and submitted when this option is selected. */
  id: string;
  /** Plain text. It is also shown in the closed field and used for type-ahead. */
  children: string;
  className?: string;
}

export function DropdownItem({ children, className, ...props }: DropdownItemProps) {
  return (
    <ListBoxItem {...props} textValue={children} className={cx("msh-dropdown__item", className)}>
      <span className="msh-dropdown__item-label">{children}</span>
      <span className="msh-dropdown__check" aria-hidden="true" />
    </ListBoxItem>
  );
}
