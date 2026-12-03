"use client";

import { createContext, forwardRef, useContext, useId, type ReactNode } from "react";
import {
  CheckboxButton,
  CheckboxField,
  CheckboxGroup as AriaCheckboxGroup,
  type CheckboxFieldProps,
  type CheckboxGroupProps as AriaCheckboxGroupProps,
} from "react-aria-components";
import { cx } from "./cx.js";
import { FieldLabel, FieldMessages } from "./field-parts.js";

// React Aria resolves an item's own validation behaviour to "native" before it looks at the group,
// so the group has to hand its choice down.
const GroupValidation = createContext<"aria" | "native" | null>(null);

export interface CheckboxProps extends Omit<
  CheckboxFieldProps,
  "children" | "className" | "style" | "inputRef" | "render"
> {
  /** The visible label. */
  children: ReactNode;
  description?: ReactNode;
  /** Shown when the checkbox is invalid. Inside a group, set `isInvalid` too. Supply it in the page language. */
  errorMessage?: ReactNode;
  size?: "md" | "sm" | "xs";
  variant?: "primary" | "neutral";
  className?: string;
}

export const Checkbox = forwardRef<HTMLInputElement, CheckboxProps>(function Checkbox(
  {
    children,
    description,
    errorMessage,
    size = "md",
    variant = "primary",
    className,
    validationBehavior,
    ...props
  },
  ref,
) {
  const groupValidation = useContext(GroupValidation);
  // React Aria reports errors for the whole group, so an item's own message is rendered and linked here.
  const itemError = groupValidation !== null && props.isInvalid ? errorMessage : undefined;
  const errorId = useId();
  const describedBy = cx(props["aria-describedby"], itemError ? errorId : undefined) || undefined;
  return (
    <CheckboxField
      {...props}
      inputRef={ref}
      validationBehavior={validationBehavior ?? groupValidation ?? "aria"}
      aria-describedby={describedBy}
      className={cx("msh-checkbox", className)}
      data-size={size}
      data-variant={variant}
    >
      <CheckboxButton className="msh-checkbox__control">
        <span className="msh-checkbox__box" aria-hidden="true" />
        <span className="msh-checkbox__label">
          {children}
          {props.isRequired && (
            <span className="msh-field__required" aria-hidden="true">
              *
            </span>
          )}
        </span>
      </CheckboxButton>
      <FieldMessages description={description} errorMessage={errorMessage} />
      {itemError && (
        <span id={errorId} className="msh-field__error">
          {itemError}
        </span>
      )}
    </CheckboxField>
  );
});

export interface CheckboxGroupProps extends Omit<
  AriaCheckboxGroupProps,
  "children" | "className" | "style" | "render"
> {
  label: ReactNode;
  description?: ReactNode;
  errorMessage?: ReactNode;
  orientation?: "vertical" | "horizontal";
  /** `Checkbox` elements, each with a `value`. */
  children: ReactNode;
  className?: string;
}

export const CheckboxGroup = forwardRef<HTMLDivElement, CheckboxGroupProps>(function CheckboxGroup(
  {
    label,
    description,
    errorMessage,
    orientation = "vertical",
    children,
    className,
    validationBehavior = "aria",
    ...props
  },
  ref,
) {
  return (
    <AriaCheckboxGroup
      {...props}
      ref={ref}
      validationBehavior={validationBehavior}
      className={cx("msh-checkbox-group", className)}
      data-orientation={orientation}
    >
      <FieldLabel isRequired={props.isRequired}>{label}</FieldLabel>
      <GroupValidation.Provider value={validationBehavior}>
        <div className="msh-checkbox-group__items">{children}</div>
      </GroupValidation.Provider>
      <FieldMessages description={description} errorMessage={errorMessage} />
    </AriaCheckboxGroup>
  );
});
