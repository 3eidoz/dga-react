"use client";

import { forwardRef, type ReactNode } from "react";
import { Input, TextField, type InputProps, type TextFieldProps } from "react-aria-components";
import { cx } from "./cx.js";
import { FieldLabel, FieldMessages } from "./field-parts.js";

export interface TextInputProps extends Omit<TextFieldProps, "children" | "className" | "style"> {
  label: ReactNode;
  description?: ReactNode;
  /** Shown when `isInvalid` is true. Supply it in the page language. */
  errorMessage?: ReactNode;
  placeholder?: InputProps["placeholder"];
  size?: "lg" | "md";
  /** `outline` (default) or a tinted fill. Filled fields keep a border so the field edge stays visible. */
  appearance?: "outline" | "filled-darker" | "filled-lighter";
  /**
   * Text or a symbol before the value, such as "+966" or "https://". Placed at the start of the line in both
   * directions. Hidden from assistive technology: say the same thing in the label or description.
   */
  addonStart?: ReactNode;
  /** Text or a symbol after the value, such as "SAR". Same rules as `addonStart`. */
  addonEnd?: ReactNode;
  /** A decorative icon at the start of the field, hidden from assistive technology. */
  startIcon?: ReactNode;
  /** Use "ltr" for phone numbers, email addresses and identifiers inside right-to-left pages. */
  inputDirection?: "ltr" | "rtl" | "auto";
  className?: string;
}

export const TextInput = forwardRef<HTMLInputElement, TextInputProps>(function TextInput(
  {
    label,
    description,
    errorMessage,
    placeholder,
    size = "lg",
    appearance = "outline",
    addonStart,
    addonEnd,
    startIcon,
    inputDirection,
    className,
    validationBehavior = "aria",
    ...props
  },
  ref,
) {
  return (
    // "aria" validation keeps messages under application control. Native browser messages
    // follow the browser language, which may not match an Arabic page.
    <TextField
      {...props}
      validationBehavior={validationBehavior}
      className={cx("msh-field", className)}
      data-size={size}
      data-appearance={appearance === "outline" ? undefined : appearance}
    >
      <FieldLabel isRequired={props.isRequired}>{label}</FieldLabel>
      {addonStart != null || addonEnd != null || startIcon != null ? (
        // Only when needed: a plain field keeps its single-element structure.
        <div className="msh-field__control">
          {addonStart != null && (
            <span className="msh-field__addon" data-position="start" aria-hidden="true">
              {addonStart}
            </span>
          )}
          {startIcon != null && (
            <span className="msh-field__icon" aria-hidden="true">
              {startIcon}
            </span>
          )}
          <Input ref={ref} className="msh-field__input" placeholder={placeholder} dir={inputDirection} />
          {addonEnd != null && (
            <span className="msh-field__addon" data-position="end" aria-hidden="true">
              {addonEnd}
            </span>
          )}
        </div>
      ) : (
        <Input ref={ref} className="msh-field__input" placeholder={placeholder} dir={inputDirection} />
      )}
      <FieldMessages description={description} errorMessage={errorMessage} />
    </TextField>
  );
});
