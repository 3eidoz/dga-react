"use client";

import { forwardRef, useRef, useState, type FormEvent, type KeyboardEvent, type ReactNode } from "react";
import { ComboBox, Group, Input, ListBox, ListBoxItem, Popover } from "react-aria-components";
import { cx } from "./cx.js";
import { appearanceAttribute, FieldLabel, FieldMessages, type FieldAppearance } from "./field-parts.js";
import { useOverlayContainer } from "./provider.js";
import { closeGlyph, Glyph } from "./tone-icon.js";

// Original placeholder glyph. The DGA icon set is not redistributed.
const searchGlyph = "M11 4a7 7 0 100 14 7 7 0 000-14zM20 20l-4-4";

export interface SearchBoxWithSuggestionsProps {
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
  /**
   * The suggestions to show for the current text, already filtered by you. The component filters and fetches
   * nothing (ADR 0015). The list is hidden while it is empty. Each string must be unique.
   */
  suggestions: readonly string[];
  /** The text in the field. Use with `onChange` for a controlled field. */
  value?: string;
  defaultValue?: string;
  /** Called on every change of the text. Update `suggestions` here. */
  onChange?: (text: string) => void;
  name?: string;
  action?: string;
  method?: "get" | "post";
  /** Called with the query when the form is submitted. Giving it turns off the browser's own submit. */
  onSearch?: (query: string) => void;
  isDisabled?: boolean;
  isReadOnly?: boolean;
  autoFocus?: boolean;
  className?: string;
}

/**
 * `SearchBox` with a suggestions list (ADR 0015). It is a separate export so the plain search form stays small.
 * The field is a combobox: arrow keys move through the suggestions, Enter on a suggestion searches for it, Enter
 * with none highlighted searches for the typed text, Escape closes the list and then clears the text.
 */
export const SearchBoxWithSuggestions = forwardRef<HTMLFormElement, SearchBoxWithSuggestionsProps>(
  function SearchBoxWithSuggestions(
    {
      label,
      description,
      placeholder,
      size = "lg",
      appearance = "outline",
      clearLabel,
      submitLabel,
      suggestions,
      value,
      defaultValue = "",
      onChange,
      name,
      action,
      method = "get",
      onSearch,
      isDisabled,
      isReadOnly,
      autoFocus,
      className,
    },
    ref,
  ) {
    const overlayContainer = useOverlayContainer();
    const form = useRef<HTMLFormElement | null>(null);
    const input = useRef<HTMLInputElement>(null);
    const [inner, setInner] = useState(defaultValue);
    const text = value ?? inner;
    const change = (next: string) => {
      setInner(next);
      onChange?.(next);
    };
    // Searches for `query`: the browser submit when there is no onSearch, onSearch otherwise.
    const search = (query: string) => {
      if (onSearch) {
        onSearch(query);
        return;
      }
      // The DOM value is what the browser submits; React has not rendered the new text yet.
      if (input.current) input.current.value = query;
      form.current?.requestSubmit();
    };
    const submit = (event: FormEvent<HTMLFormElement>) => {
      if (!onSearch) return;
      event.preventDefault();
      onSearch(input.current?.value ?? "");
    };
    const keyDown = (event: KeyboardEvent<HTMLInputElement>) => {
      const open = event.currentTarget.getAttribute("aria-expanded") === "true";
      if (event.key === "Enter" && open && !event.currentTarget.getAttribute("aria-activedescendant")) {
        // React Aria stops the browser submit while the list is open, so search here.
        event.preventDefault();
        search(event.currentTarget.value);
      }
      if (event.key === "Escape" && !open && text !== "") {
        change("");
      }
    };
    return (
      <form
        ref={(node) => {
          form.current = node;
          if (typeof ref === "function") ref(node);
          else if (ref) ref.current = node;
        }}
        role="search"
        action={action}
        method={method}
        onSubmit={submit}
        className={cx("msh-search", className)}
      >
        <ComboBox
          className="msh-field msh-search__field"
          data-size={size}
          data-appearance={appearanceAttribute(appearance)}
          items={suggestions.map((id) => ({ id }))}
          allowsCustomValue
          allowsEmptyCollection={false}
          menuTrigger="input"
          inputValue={text}
          onInputChange={change}
          onSelectionChange={(key) => {
            if (key !== null) search(String(key));
          }}
          name={name}
          isDisabled={isDisabled}
          isReadOnly={isReadOnly}
          autoFocus={autoFocus}
          validationBehavior="aria"
        >
          <FieldLabel>{label}</FieldLabel>
          <Group className="msh-field__control">
            <span className="msh-field__icon" aria-hidden="true">
              <Glyph d={searchGlyph} />
            </span>
            <Input ref={input} className="msh-field__input" placeholder={placeholder} onKeyDown={keyDown} />
            {text !== "" && !isDisabled && !isReadOnly && (
              <button
                type="button"
                className="msh-search__button"
                aria-label={clearLabel}
                onClick={() => {
                  change("");
                  input.current?.focus();
                }}
              >
                <Glyph d={closeGlyph} />
              </button>
            )}
            <button
              type="submit"
              className="msh-search__button"
              aria-label={submitLabel}
              disabled={isDisabled}
            >
              <Glyph d={searchGlyph} />
            </button>
          </Group>
          <FieldMessages description={description} errorMessage={null} />
          <Popover className="msh-popover msh-search__popover" UNSTABLE_portalContainer={overlayContainer}>
            <ListBox className="msh-search__list">
              {(item: { id: string }) => (
                <ListBoxItem id={item.id} textValue={item.id} className="msh-search__option">
                  {item.id}
                </ListBoxItem>
              )}
            </ListBox>
          </Popover>
        </ComboBox>
      </form>
    );
  },
);
