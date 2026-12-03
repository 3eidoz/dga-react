"use client";

import { forwardRef, useRef, type ReactNode } from "react";
import {
  RadioButton,
  RadioField,
  RadioGroup as AriaRadioGroup,
  Text,
  type RadioFieldProps,
  type RadioGroupProps as AriaRadioGroupProps,
} from "react-aria-components";
import { cx } from "./cx.js";
import { FieldLabel, FieldMessages } from "./field-parts.js";
import { useTabStop } from "./use-tab-stop.js";

export interface RadioProps extends Omit<
  RadioFieldProps,
  "children" | "className" | "style" | "inputRef" | "render"
> {
  /** The visible label. */
  children: ReactNode;
  description?: ReactNode;
  variant?: "primary" | "neutral";
  className?: string;
}

/** Must be placed inside a `RadioGroup`, which owns selection and validation. */
export const Radio = forwardRef<HTMLInputElement, RadioProps>(function Radio(
  { children, description, variant = "primary", className, ...props },
  ref,
) {
  return (
    <RadioField {...props} inputRef={ref} className={cx("msh-radio", className)} data-variant={variant}>
      <RadioButton className="msh-radio__control">
        <span className="msh-radio__circle" aria-hidden="true" />
        <span className="msh-radio__label">{children}</span>
      </RadioButton>
      {description && (
        <Text slot="description" className="msh-field__description">
          {description}
        </Text>
      )}
    </RadioField>
  );
});

export interface RadioGroupProps extends Omit<
  AriaRadioGroupProps,
  "children" | "className" | "style" | "render"
> {
  label: ReactNode;
  description?: ReactNode;
  /** Shown when the group is invalid. Supply it in the page language. */
  errorMessage?: ReactNode;
  /** `Radio` elements. */
  children: ReactNode;
  className?: string;
}

export const RadioGroup = forwardRef<HTMLDivElement, RadioGroupProps>(function RadioGroup(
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
  const items = useRef<HTMLDivElement>(null);
  useTabStop(items);
  return (
    <AriaRadioGroup
      {...props}
      ref={ref}
      orientation={orientation}
      validationBehavior={validationBehavior}
      className={cx("msh-radio-group", className)}
    >
      <FieldLabel isRequired={props.isRequired}>{label}</FieldLabel>
      <div ref={items} className="msh-radio-group__items">
        {children}
      </div>
      <FieldMessages description={description} errorMessage={errorMessage} />
    </AriaRadioGroup>
  );
});
