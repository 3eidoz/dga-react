# Style contract

These class names, data attributes, DOM structure and `--msh-*` variables are public API.
Changing them is a breaking change. Variables starting with `--_` are private.

Load `index.css`, or `base.css` followed by per-component files.

## Button

`button.msh-button[data-variant][data-size][data-pending?]`

- `data-variant`: `primary` (default), `neutral`, `secondary-outline`, `subtle`, `danger`
- `data-size`: `lg` (default), `md`, `sm`
- child `.msh-button__spinner` while pending

## Text input

`.msh-field[data-size][data-invalid?][data-disabled?]` containing `label.msh-field__label`
(optional `.msh-field__required`), `input.msh-field__input`, `.msh-field__description?`, `.msh-field__error?`

- `data-size`: `lg` (default), `md`
- Non-React consumers must wire `label[for]`, `aria-describedby` and `aria-invalid` themselves.

## Alert

`.msh-alert[data-tone]` containing `.msh-alert__icon`, `.msh-alert__content`
(`.msh-alert__title`, `.msh-alert__body?`), `button.msh-alert__dismiss?`

- `data-tone`: `info` (default), `success`, `warning`, `danger`, `neutral`

## Theming

Override `--msh-*` variables on `:root` for a brand theme. To theme one subtree, override the variables the
component CSS consumes (semantic or component level). Overriding a primitive on a subtree does not recompute
variables derived from it at the root.

## Live regions

A button given `pendingLabel` renders a sibling `span[role=status].msh-visually-hidden` after itself, which
affects `:last-child` selectors. Pass `pendingLabel` before the pending state starts, or it may not be announced.
Screen readers often ignore a polite region inserted already filled: for polite messages, keep a container with
`role="status"` on the page and render the Alert into it.
