"use client";

import { forwardRef, type ReactNode } from "react";
import {
  FieldError,
  Input,
  Label,
  Text,
  TextField,
  type InputProps,
  type TextFieldProps,
} from "react-aria-components";
import { cx } from "./cx.js";

export interface TextInputProps extends Omit<TextFieldProps, "children" | "className" | "style"> {
  label: ReactNode;
  description?: ReactNode;
  /** Shown when `isInvalid` is true. Supply it in the page language. */
  errorMessage?: ReactNode;
  placeholder?: InputProps["placeholder"];
  size?: "lg" | "md";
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
    >
      <Label className="msh-field__label">
        {label}
        {props.isRequired && (
          <span className="msh-field__required" aria-hidden="true">
            *
          </span>
        )}
      </Label>
      <Input ref={ref} className="msh-field__input" placeholder={placeholder} dir={inputDirection} />
      {description && (
        <Text slot="description" className="msh-field__description">
          {description}
        </Text>
      )}
      <FieldError className="msh-field__error">{errorMessage}</FieldError>
    </TextField>
  );
});
