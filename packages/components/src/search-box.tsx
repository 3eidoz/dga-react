"use client";

import { forwardRef, useRef, type FormEvent, type ReactNode } from "react";
import { Button, Input, SearchField, type SearchFieldProps } from "react-aria-components";
import { cx } from "./cx.js";
import { appearanceAttribute, FieldLabel, FieldMessages, type FieldAppearance } from "./field-parts.js";
import { closeGlyph, Glyph } from "./tone-icon.js";

// Original placeholder glyph. The DGA icon set is not redistributed.
const searchGlyph = "M11 4a7 7 0 100 14 7 7 0 000-14zM20 20l-4-4";

export interface SearchBoxProps extends Omit<
  SearchFieldProps,
  "children" | "className" | "style" | "onSubmit" | "render"
> {
  /** The field's visible name, for example "Search the site". */
  label: ReactNode;
  description?: ReactNode;
  placeholder?: string;
  size?: "lg" | "md";
  appearance?: FieldAppearance;
  /** The accessible name of the clear button, in the page language. */
  clearLabel: string;
  /** The accessible name of the submit button, in the page language. */
  submitLabel: string;
  /** Where the form sends the query when JavaScript is off or `onSearch` is not given. Default: the current page. */
  action?: string;
  method?: "get" | "post";
  /**
   * Called with the query when the form is submitted. Giving it turns off the browser's own submit, so use it only
   * for client side search. Without it the form is a plain GET form (ADR 0015).
   */
  onSearch?: (query: string) => void;
  className?: string;
}

/**
 * A search form: a `role="search"` landmark with a labelled search field, a clear button and a submit button
 * (ADR 0015). It fetches nothing. Suggestions are a separate, later layer.
 */
export const SearchBox = forwardRef<HTMLFormElement, SearchBoxProps>(function SearchBox(
  {
    label,
    description,
    placeholder,
    size = "lg",
    appearance = "outline",
    clearLabel,
    submitLabel,
    action,
    method = "get",
    onSearch,
    className,
    ...props
  },
  ref,
) {
  const input = useRef<HTMLInputElement>(null);
  const submit = (event: FormEvent<HTMLFormElement>) => {
    if (!onSearch) return;
    event.preventDefault();
    onSearch(input.current?.value ?? "");
  };
  return (
    <form
      ref={ref}
      role="search"
      action={action}
      method={method}
      onSubmit={submit}
      className={cx("msh-search", className)}
    >
      <SearchField
        {...props}
        className="msh-field msh-search__field"
        data-size={size}
        data-appearance={appearanceAttribute(appearance)}
      >
        {({ isEmpty }) => (
          <>
            <FieldLabel isRequired={props.isRequired}>{label}</FieldLabel>
            <div className="msh-field__control">
              <span className="msh-field__icon" aria-hidden="true">
                <Glyph d={searchGlyph} />
              </span>
              <Input ref={input} className="msh-field__input" placeholder={placeholder} />
              {/* Only while there is text to clear. */}
              {!isEmpty && (
                <Button className="msh-search__button" aria-label={clearLabel}>
                  <Glyph d={closeGlyph} />
                </Button>
              )}
              <button
                type="submit"
                className="msh-search__button"
                aria-label={submitLabel}
                disabled={props.isDisabled}
              >
                <Glyph d={searchGlyph} />
              </button>
            </div>
            <FieldMessages description={description} errorMessage={null} />
          </>
        )}
      </SearchField>
    </form>
  );
});
