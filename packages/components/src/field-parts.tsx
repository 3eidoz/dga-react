import type { ReactNode } from "react";
import { FieldError, Label, Text } from "react-aria-components";

/** Internal. Label and messages shared by the text fields. */
export function FieldLabel({ children, isRequired }: { children: ReactNode; isRequired?: boolean }) {
  return (
    <Label className="msh-field__label">
      {children}
      {isRequired && (
        <span className="msh-field__required" aria-hidden="true">
          *
        </span>
      )}
    </Label>
  );
}

export function FieldMessages({
  description,
  errorMessage,
}: {
  description: ReactNode;
  errorMessage: ReactNode;
}) {
  return (
    <>
      {description && (
        <Text slot="description" className="msh-field__description">
          {description}
        </Text>
      )}
      <FieldError className="msh-field__error">{errorMessage}</FieldError>
    </>
  );
}

/** Fill style shared by the text fields. Outline is the default and renders no attribute. */
export type FieldAppearance = "outline" | "filled-darker" | "filled-lighter";

export const appearanceAttribute = (appearance: FieldAppearance) =>
  appearance === "outline" ? undefined : appearance;
