"use client";

import { forwardRef, type ReactNode } from "react";
import { TextArea, TextField, type TextAreaProps, type TextFieldProps } from "react-aria-components";
import { cx } from "./cx.js";
import { appearanceAttribute, FieldLabel, FieldMessages, type FieldAppearance } from "./field-parts.js";

export interface TextareaProps extends Omit<TextFieldProps, "children" | "className" | "style" | "type"> {
  label: ReactNode;
  description?: ReactNode;
  /** Shown when `isInvalid` is true. Supply it in the page language. */
  errorMessage?: ReactNode;
  placeholder?: TextAreaProps["placeholder"];
  /** Visible lines. The control is never shorter than the specified minimum height. */
  rows?: number;
  inputDirection?: "ltr" | "rtl" | "auto";
  appearance?: FieldAppearance;
  className?: string;
}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(function Textarea(
  {
    label,
    description,
    errorMessage,
    placeholder,
    rows,
    inputDirection,
    appearance = "outline",
    className,
    validationBehavior = "aria",
    ...props
  },
  ref,
) {
  return (
    <TextField
      {...props}
      validationBehavior={validationBehavior}
      className={cx("msh-field", className)}
      data-appearance={appearanceAttribute(appearance)}
    >
      <FieldLabel isRequired={props.isRequired}>{label}</FieldLabel>
      <TextArea
        ref={ref}
        className="msh-field__input msh-field__textarea"
        placeholder={placeholder}
        rows={rows}
        dir={inputDirection}
      />
      <FieldMessages description={description} errorMessage={errorMessage} />
    </TextField>
  );
});
