# Style contract

These class names, data attributes, DOM structure and `--msh-*` variables are public API.
Changing them is a breaking change. Variables starting with `--_` are private.

Load `index.css`, or `base.css` followed by per-component files. `base.css` holds only the primitive and semantic tokens and the base rules; each component file carries the component tokens it uses (ADR 0013).

## Button

`button.msh-button[data-variant][data-size][data-destructive?][data-on-color?][data-selected?][data-icon-only?][data-pending?]`

- `data-variant`: `primary` (default), `neutral`, `secondary-solid`, `secondary-outline`, `subtle`, `transparent`, `danger`
- `data-size`: `lg` (default), `md`, `sm`
- `data-destructive`: the red version of `primary`, `secondary-solid`, `secondary-outline`, `subtle` or `transparent`. Not defined for `neutral`; `danger` is the same look as `primary` with it
- `data-on-color`: for dark or brand backgrounds; not defined for `danger`
- `data-selected`: the selected look. Pair it with `aria-pressed="true"` on the button; non-React consumers must set both
- `data-icon-only`: a square button (40, 32 or 24px) holding one `.msh-button__icon` and a `.msh-visually-hidden` label
- `.msh-button__icon` before or after the label sizes an SVG child (24, 20 or 16px) and is decorative: set `aria-hidden="true"`
- child `.msh-button__spinner` while pending
- `transparent` changes the text colour on hover and press, not the background

## Text input

`.msh-field[data-size][data-invalid?][data-disabled?]` containing `label.msh-field__label`
(optional `.msh-field__required`), `input.msh-field__input`, `.msh-field__description?`, `.msh-field__error?`

- `data-size`: `lg` (default), `md`
- `data-appearance` on `.msh-field`: absent (outline), `filled-darker`, `filled-lighter`. Textarea and Dropdown input use the same attribute and rules. On `filled-darker` the placeholder uses a darker grey (`--msh-field-placeholder-on-filled`) to keep 4.5:1.
- With a prefix, suffix or icon the input is wrapped: `.msh-field__control` containing `.msh-field__icon?` (decorative),
  `.msh-field__addon[data-position="start"|"end"]` (decorative, `aria-hidden`) and the unchanged `input.msh-field__input`.
  The control draws the border, fill and focus indicator. A plain field keeps the single-element structure.
- Addon and icon text is not announced: put anything a user must hear in the label or description.
- Non-React consumers must wire `label[for]`, `aria-describedby` and `aria-invalid` themselves.

## Textarea

Same structure as Text input (without `data-size`), with `textarea.msh-field__input.msh-field__textarea`. `textarea.css` includes the
shared field rules.

## Checkbox

`.msh-checkbox[data-size][data-variant]` containing `label.msh-checkbox__control` (a visually hidden
`input`, `.msh-checkbox__box`, `.msh-checkbox__label`), `.msh-field__description?`, `.msh-field__error?`

- `data-size`: `md` (default), `sm`, `xs`; `data-variant`: `primary` (default), `neutral`
- state attributes on the control: `data-selected`, `data-indeterminate`, `data-hovered`, `data-pressed`,
  `data-focused`, `data-focus-visible`, `data-invalid`, `data-required`, `data-readonly`, `data-disabled`
- required checkboxes add `.msh-field__required` inside the label; an invalid item in a group may add its own
  `.msh-field__error`
- the group carries `data-invalid`, `data-required`, `data-readonly` and `data-disabled`
- read-only has no distinct resting style
- `.msh-checkbox-group[data-orientation]` containing a `.msh-field__label`, `.msh-checkbox-group__items`
  and the group messages
- non-React consumers must maintain the state attributes themselves
- `checkbox.css` includes the shared field rules

## Radio

`.msh-radio-group[data-orientation]` containing a `.msh-field__label`, `.msh-radio-group__items` and the group
messages. Each item is `.msh-radio[data-variant]` containing `label.msh-radio__control` (a visually hidden
`input`, `.msh-radio__circle`, `.msh-radio__label`) and `.msh-field__description?`.

- `data-variant`: `primary` (default), `neutral`
- state attributes on the control: `data-selected`, `data-hovered`, `data-pressed`, `data-focus-visible`,
  `data-invalid`, `data-readonly`, `data-disabled`
- non-React consumers must maintain the state attributes themselves
- `radio.css` includes the shared field rules
- `value={null}` means no selection. The React component keeps the group reachable with Tab when the value is
  empty or matches no option, after clearing and after form reset. WebKit still skips a group whose selected
  option is disabled, so do not select a disabled option

## Dropdown input

`.msh-field.msh-dropdown[data-size]` containing `.msh-field__label`,
`button.msh-field__input.msh-dropdown__trigger` (`.msh-dropdown__value[data-placeholder?]`,
`.msh-dropdown__chevron`) and the field messages. While open, `.msh-dropdown__popover > .msh-dropdown__list`
holds `.msh-dropdown__item` elements (`.msh-dropdown__item-label`, `.msh-dropdown__check`) at the end of the
document.

- item state attributes: `data-selected`, `data-hovered`, `data-pressed`, `data-focus-visible`, `data-disabled`
- `--trigger-width` sizes the popover; React Aria sets it
- the popover also has `.msh-popover` (see Overlays); variables overridden on a subtree reach it only inside a `MashrabiyaProvider`
- non-React consumers must implement the listbox behaviour themselves
- `dropdown.css` includes the shared field rules

## Link

`a.msh-link[data-variant][data-size?][data-standalone?][data-blocked?]`

- `data-variant`: `primary` (default), `neutral`, `on-color`
- `data-size`: `md`, `sm`; omitted links inherit the text size
- a visited `neutral` link takes the primary visited colour, as in Figma
- `primary` meets 4.5:1 on white and the `-25` tints, not on darker surfaces such as
  `--msh-semantic-surface-hover` (4.32:1); use `neutral` there
- underlined unless `data-standalone`; `data-blocked` marks a rejected URL (no `href`)

## Alert

`.msh-alert[data-tone][data-appearance?]` containing `.msh-alert__icon`, `.msh-alert__content`
(`.msh-alert__title`, `.msh-alert__body?`), `button.msh-alert__dismiss?`, `.msh-alert__actions?` (last child)

- `data-tone`: `info` (default), `success`, `warning`, `danger`, `neutral`
- `data-appearance="white"`: white fill and neutral title; absent means tinted.
- `.msh-alert__actions` holds buttons, indented by the icon width, and stacks them at full width up to 40rem.

## Tag

`span.msh-tag[data-tone][data-size][data-outline?][data-rounded?][data-icon-only?]` containing
`.msh-tag__icon?`, `.msh-tag__text` and `.msh-tag__icon?` (in reading order), or a single `.msh-tag__icon` and a
`.msh-visually-hidden` label when icon-only.

- `data-tone`: `neutral` (default), `success`, `danger`, `warning`, `info`, `on-color`
- `data-size`: `md` (default), `sm`, `xs`
- `data-outline`: no fill, stronger border; `data-rounded`: pill radius
- not interactive: no role, no tab stop. A removable or clickable tag is a different component
- `on-color` needs a dark background (white text on a 20% white fill is below 4.5:1 on the brand green 600)
- icons are supplied by the consumer and sized by the contract; they should be `aria-hidden`
- text is 12px at `md` and `sm`, 10px at `xs` (owner decision: the Figma export does not resolve it per variant)

## Progress bar

`div.msh-progress[data-size][data-tone][data-status?][data-indeterminate?]` containing a label
(`.msh-progress__label`, or `.msh-visually-hidden` when hidden), `div.msh-progress__track[role=progressbar]`
with one `.msh-progress__fill` (and `.msh-progress__value` inside it for `lg`), and `.msh-progress__helper?`.

- `data-size`: `md` (default), `sm`, `lg`; `data-tone`: `primary` (default), `neutral`
- `data-status`: `error` or `success`. The fill is 100% and recoloured, and the helper text must say the state in words
- the fill width comes from the `--_value` custom property set inline (a percentage); absent means indeterminate
- the track carries `aria-labelledby` (the label), `aria-describedby` (the helper), `aria-valuemin`/`aria-valuemax`
  and, unless indeterminate, `aria-valuenow` and optional `aria-valuetext`
- indeterminate motion stops under `prefers-reduced-motion`; forced colors use `Highlight` for the fill
- the figure inside the `lg` fill is `aria-hidden`: the value is announced from the track

## Progress indicator (steps)

`ol.msh-steps[data-orientation][data-variant]` of `li.msh-steps__step[data-status]`, each with
`span.msh-steps__marker[aria-hidden]` and `span.msh-steps__content` (`.msh-steps__title`, then
`.msh-steps__description?`).

- `data-orientation`: `horizontal` (default), `vertical`; `data-variant`: `circles` (default, numbered), `dots`
- `data-status`: `completed`, `current`, `upcoming`. The current step also has `aria-current="step"`
- the title ends with a `.msh-visually-hidden` ": status" so the state is text, not colour or shape
- the number is a CSS counter on the marker (Arabic-Indic under `:lang(ar)`); the tick is drawn with borders
- the connector is `::after` on each step except the last; it is green after a completed step
- not interactive: no links, no tab stops. The upcoming number uses neutral 500 (the Figma neutral 300 is 1.46:1)

## Radial stepper

`div.msh-radial[data-size][data-tone][data-on-color?]` containing `span.msh-radial__ring` (an `svg[aria-hidden]` with
`.msh-radial__track` and `.msh-radial__arc`, then `.msh-radial__progress`) and `span.msh-radial__text`
(`.msh-radial__title`, `.msh-radial__description?`, `.msh-radial__next?`).

- `data-size`: `40`, `48`, `64`, `80` (default), `120` (ring diameter in px); `data-tone`: `primary` (default), `neutral`
- `data-on-color`: white arc on a 30% white track, white text; for dark or brand backgrounds only
- the arc length is `stroke-dasharray` on a path of length 100; it runs with the reading direction (mirrored under `:dir(rtl)`)
- the ring is decorative: the position is the `.msh-radial__progress` text, in the page language
- not interactive; no role, no tab stop

## File upload

`div.msh-upload[role=group][data-multiple?][data-disabled?][data-dragging?]` containing `.msh-upload__label`, then either
`.msh-upload__zone` (multiple: `.msh-upload__icon?`, `.msh-upload__lead?`, `.msh-upload__description?`, the picker) or
`.msh-upload__description?` and `.msh-upload__single` (single: the picker, removed once the file is added), then
`ul.msh-upload__list` of `li.msh-upload__file[data-status]` and a visually hidden `[role=status]`.

- the picker is `input[type=file].msh-visually-hidden[aria-hidden][tabindex=-1]` plus a Button that calls `input.click()`
- `data-status`: `loading` (spinner, with a `.msh-progress`), `uploaded` (tick), `error` (mark, and `.msh-upload__error` linked by `aria-describedby`)
- a row is `.msh-upload__file-row` with `.msh-upload__status[aria-hidden]`, `.msh-upload__name` (a `bdi` and a hidden ": status") and a remove button
- `data-dragging` only exists in multiple mode and while a drag is over the zone
- UI only (ADR 0011): no network. `accept`, size and count checks are hints; the server must validate

## Date picker

`div.msh-field.msh-datepicker[data-size][data-appearance?]` (the React Aria DatePicker group) containing `.msh-field__label`,
`.msh-field__control.msh-datepicker__group[role=group]` (a `.msh-datepicker__input` of `.msh-datepicker__segment[data-type]`
elements and `button.msh-datepicker__trigger`), the field messages, and a popover `.msh-popover.msh-datepicker__popover`
holding `div[role=dialog].msh-datepicker__dialog` and `.msh-calendar` (`header.msh-calendar__header`, `table.msh-calendar__grid`).

- needs `text-input.css` (the field rules) and `popover.css`; load the stylesheet after them or use `index.css`
- a calendar cell is `.msh-calendar__cell` with React Aria states: `data-selected`, `data-today`, `data-outside-month`, `data-disabled`, `data-unavailable`, `data-hovered`, `data-pressed`, `data-focus-visible`
- every date segment is at least 24px wide and tall (WCAG 2.2 target size)
- the chevrons flip with `:dir(rtl)` so previous points toward the start of the line
- the stored value is a Gregorian ISO string (ADR 0010); the displayed calendar comes from the component's `calendar` prop
- needs the `@internationalized/date` dependency, which the components package declares

## Table

`div.msh-table-wrap[role=region][tabindex=0][aria-label][data-contained?]` containing `table.msh-table[data-striped?][data-compact?]`
with `caption.msh-table__caption` (or `.msh-visually-hidden` when the caption is hidden), `thead.msh-table__head`,
`tbody.msh-table__body`, `tr.msh-table__row[data-selected?]`, `th.msh-table__header-cell[scope][aria-sort?][data-sort?]` and `td.msh-table__cell`.

- needs `base.css` for `.msh-visually-hidden`
- a sortable header holds one `.msh-table__sort` (a `button` or `a`) with `.msh-table__sort-label` and `svg.msh-table__sort-icon` (paths `.msh-table__sort-up` and `.msh-table__sort-down`); the look follows `data-sort` on the `th`
- a checkbox is `input[type=checkbox].msh-table__check` inside a `.msh-table__cell--select` cell; `indeterminate` is a DOM property
- the row's background priority is selected, then hover, then alternate
- the wrapper scrolls horizontally; rows are never turned into blocks. Inside a flex or grid parent, give the table's parent `min-inline-size: 0` (or `minmax(0, 1fr)`), or the table widens the parent instead of scrolling
- sorting and selection are the consumer's state (ADR 0012); the stylesheet only draws it

## Notification

`div.msh-notification[data-tone][role?]` containing `div.msh-notification__row` with `span.msh-notification__icon` (an `svg` and an optional
`.msh-visually-hidden` tone label), `p.msh-notification__message` (an optional `strong.msh-notification__lead`, then the text),
an optional `div.msh-notification__actions` and an optional `button.msh-notification__dismiss`.

- `data-tone` is `info`, `success`, `warning`, `danger` or `neutral`; the strip is page wide and has a 2px bottom line in the tone color
- needs `base.css` for `.msh-visually-hidden`
- a link inside `.msh-notification__actions` takes the strip's text color and is underlined
- no live role unless the consumer sets `role="status"` or `role="alert"` (the component's `live` prop does this)
- ADR 0014: use Alert inside content and Notification across the page

## Toast

`div.msh-toast-region` (fixed, bottom end, `z-index` from `--msh-semantic-layer-toast`) containing `div.msh-toast[data-tone]` with
`span.msh-toast__icon`, `div.msh-toast__content` (title then description), a close `button` and an optional `div.msh-toast__actions`.

- `data-tone` is `info`, `success`, `warning`, `danger` or `neutral`; a bar in the tone color sits on the start edge, and on the top edge under 40rem
- the region is portaled to `body` by the provider, so it carries the theme class and `lang` itself; do not rely on inheritance from the app root
- under 40rem the actions stack at full width
- the fade in applies only under `prefers-reduced-motion: no-preference`
- ADR 0014: toasts with actions are persistent; use Notification for messages that must stay on the page

## Search Box

`form.msh-search[role="search"]` containing `.msh-field.msh-search__field[data-size][data-appearance]` with a `label.msh-field__label`,
`div.msh-field__control` (a `span.msh-field__icon`, the `input.msh-field__input` of type search, an optional clear
`button.msh-search__button` and the submit `button.msh-search__button`) and an optional `.msh-field__description`.

- it reuses the TextInput field rules; `search.css` carries them, so it works without `text-input.css`
- the browser's own clear control in a search input is hidden; the component draws one
- the clear button is not in the markup while the field is empty
- without JavaScript the form submits as a GET form to `action` with the input's `name`
- suggestions are `SearchBoxWithSuggestions` (`search-suggestions.css`, which carries these rules too): the input is a combobox, and the list is `div.msh-popover.msh-search__popover` holding `.msh-search__list` and `.msh-search__option` items, portaled to the overlay root; its width is `--trigger-width`

## Rating

Input: `div.msh-rating[data-size][data-tone]` (a radio group) with an optional label and `div.msh-rating__items` holding
`div.msh-rating__item`, each with `label.msh-rating__star[data-filled]` that wraps a visually hidden radio and an `svg.msh-rating__glyph`.
Display: `span.msh-rating-display[role="img"][data-size][data-tone]` with one `span.msh-rating-display__star` per star; a filled
or half star adds `span.msh-rating-display__fill` (`data-half` for half) over the empty glyph.

- `data-size` is `lg`, `md` or `sm` (48, 32 and 24px stars); `data-tone` is `default` or `brand`
- the filled stars are marked with `data-filled`; `data-hovered` draws the halo
- a half star is clipped to the start half and flips with `:dir(rtl)`
- in forced colors empty stars are outlines and filled stars are solid, so color is not the only signal
- needs the field label rules (the file carries them) and `base.css` for `.msh-visually-hidden`

## Card

`.msh-card[data-effect]` containing, in any order, `.msh-card__media`, `.msh-card__icon`, `.msh-card__content`
(`.msh-card__title`, then `p` elements), `.msh-card__tags` and `.msh-card__actions`. Children of the card are
stacked with the card gap, so any other element can be a child too.

- `data-effect`: `shadow` (default), `stroke`, `none`
- `.msh-card__title` is a heading element chosen by the page (`h2` to `h6`); the class sets the look only
- `.msh-card__media` styles a direct `img`, `picture` or `svg` child (full width, 8px radius); the image needs its own `alt`
- `.msh-card__icon` is a 48px circle and is decorative: set `aria-hidden="true"` yourself outside React
- `Card` itself is not interactive: no role, hover, focus or disabled styling
- `.msh-card--expandable` (`ExpandableCard`, a React Aria `Disclosure`): `.msh-card__actions` ends with `button.msh-card__toggle` (icon button, `aria-expanded`, needs an accessible name) and `.msh-card__panel` follows it. `data-expanded` and `data-disabled` come from React Aria
- `.msh-card--selectable` (`SelectableCard`): the card contains one `.msh-checkbox.msh-card__select`. The checkbox control stretches over the whole card with a pseudo-element, so interactive content inside the card would sit under it and must be avoided. Selected, hover, focus and disabled are read from the input with `:has()`
- a whole-card link needs its own pattern (one real link inside, stretched with CSS) and is not provided

## Accordion

`.msh-accordion[data-size][data-flush?][data-icon]` containing `.msh-accordion__item` elements. Each item is a
heading `.msh-accordion__heading` with a `button.msh-accordion__trigger` (`.msh-accordion__title`,
`.msh-accordion__chevron`) followed by a `.msh-accordion__panel` that holds `.msh-accordion__content`.

- `data-size`: `md` (default, 48px header), `sm` (40px), `lg` (56px)
- `data-flush`: no inline padding; `data-icon`: `end` (default) or `start`, the side of the chevron
- the trigger takes `aria-expanded` and `aria-controls`; `aria-expanded="true"` flips the chevron; a disabled item uses `disabled` on the button
- the heading level is chosen by the page (`h2` to `h6`); the panel is hidden when collapsed (React Aria uses the `hidden` attribute)
- each item draws a top border only; there is no hover or pressed style (none in the Figma export)
- non-React consumers must maintain `aria-expanded`, `aria-controls` and panel visibility themselves

## Breadcrumbs

`nav.msh-breadcrumbs[aria-label]` containing `ol.msh-breadcrumbs__list` and `li.msh-breadcrumbs__item` elements.
An item holds one of: an `a.msh-link` (neutral, small, standalone), `span.msh-breadcrumbs__current[aria-current="page"]`,
or `button.msh-breadcrumbs__more` (the fold). Every item except the last ends with
`span.msh-breadcrumbs__separator[aria-hidden="true"]`.

- the last item is the current page and is not a link
- the separator is a chevron that is mirrored with `:dir(rtl)`, so the element needs an ancestor with `dir` set
- the fold button needs its own accessible name (React: `expandLabel`); revealing the trail and moving focus is up to non-React consumers
- the list wraps onto further lines when it is too wide
- the compact mobile form (a back link only) is not provided

## Overlays

`.msh-popover` holds the shared rules for anything rendered at the end of the document: layer, border, radius,
surface, shadow, a forced colours border and no motion under reduced motion. Component classes add size and
spacing. `popover.css` is standalone; `dropdown.css` includes it.

- layers, low to high: `--msh-semantic-layer-sticky` (100), `-modal` (200), `-popover` (300), `-tooltip` (400),
  `-toast` (500, reserved). Not read from Figma; leave gaps for your own layers
- without a provider, overlays render at the end of `body`, so theme them at `:root`
- inside `MashrabiyaProvider` they render into `div.msh-overlay-root[lang][dir]` at the end of the provider, so
  subtree variables reach them; `overlayClassName` adds a class to that element. An ancestor with `transform`,
  `filter` or `contain` traps fixed positioning, so do not put the provider inside one

## Tooltip

`.msh-popover.msh-tooltip[data-inverted?][data-placement]` containing `.msh-tooltip__arrow > svg` (optional),
`.msh-tooltip__icon` (optional, `aria-hidden`) and `.msh-tooltip__body` (`.msh-tooltip__title` optional,
`.msh-tooltip__text`). Rendered at the end of the document or in the provider's overlay root.

- layer `--msh-semantic-layer-tooltip`; colours, width (15rem), radius, padding, icon size and shadow are
  `--msh-tooltip-*`
- the arrow is hidden in forced colours; the transparent border is painted there instead
- non-React consumers must show it on hover and focus, hide it on Escape, and link it with `aria-describedby`
- `tooltip.css` includes the shared popover rules

## Modal

`.msh-modal-overlay` (fixed, full viewport, the scrim) containing `.msh-modal[data-align="start|center"]` and
`.msh-modal__dialog[role=dialog|alertdialog]`, which holds `.msh-modal__header` (`.msh-modal__top` with the
optional `.msh-modal__icon` and `.msh-modal__close`, then `.msh-modal__title`), `.msh-modal__body` and the
optional `.msh-modal__actions` (tertiary action first, then `.msh-modal__actions-end`).

- layer `--msh-semantic-layer-modal`; surface, text, width (37.5rem), radius, padding, gap, icon and shadow are
  `--msh-modal-*`; `--msh-modal-scrim` is an Assumption (black at 50%), not a Figma reading
- below 30rem the actions stack at full width in DOM order
- non-React consumers must trap focus, close on Escape, restore focus, hide the page from assistive
  technology and stop it scrolling
- `modal.css` needs `button.css` for the close button and actions

## Dropdown menu

`.msh-popover.msh-menu-popover` containing `.msh-menu[role=menu]`, which holds `.msh-menu__item` elements or
`section.msh-menu__section` groups (`.msh-menu__label`, then items). An item holds the optional
`.msh-menu__icon` (`aria-hidden`), `.msh-menu__label-text` and the optional `.msh-menu__trail`.

- item state attributes: `data-hovered`, `data-focused`, `data-pressed`, `data-selected`, `data-focus-visible`,
  `data-disabled`
- colours, radii, minimum width (14rem, or the trigger width if larger), icon size and shadow are `--msh-menu-*`
- the trigger is the consumer's element; it gets `aria-haspopup` and `aria-expanded`
- non-React consumers must implement the menu button pattern themselves
- `menu.css` includes the shared popover rules

## Pagination

`nav.msh-pagination[data-size="lg|md|sm"][aria-label] > ul.msh-pagination__list > li`, each holding a page
(`a.msh-pagination__page` or `button.msh-pagination__page`, the current one with `aria-current="page"`), a
decorative `.msh-pagination__ellipsis` inside an `aria-hidden` item, or previous and next, which use the Button
contract (`.msh-button[data-variant="subtle"][data-icon-only]`, a disabled `button` at either end) with the
arrow inside `.msh-pagination__arrow`.

- the current page bar (24 by 3, green 600) is `::after`; it becomes CanvasText in forced colours
- arrows mirror under `[dir="rtl"]`
- `pagination.css` needs `button.css`

## Skip link

`a.msh-skip-link[href^="#"]`, clipped to 1px until `:focus`, then fixed at the start corner above every layer.
A community extension (COM-010), not a DGA design. The target needs `tabindex="-1"` unless it is focusable.

## Footer

`footer.msh-footer[data-tone="default|dark"] > .msh-footer__content`, holding `nav.msh-footer__nav[aria-label]`
of `section.msh-footer__group[data-layout="stack|inline"]` (`.msh-footer__title` heading, then
`ul.msh-footer__list`) and `.msh-footer__legal` (`.msh-footer__legal-main` with `ul.msh-footer__legal-links`
and `.msh-footer__legal-info` holding `p.msh-footer__caption`, then the optional `.msh-footer__logos`).

- groups are an auto-fill grid of equal columns (11rem minimum), two columns below 37.5rem
- colours and spacing are `--msh-footer-*`; on `dark`, use on-colour links and buttons
- `footer.css` needs `link.css` and `button.css` for its contents

## Tabs

`.msh-tabs[data-size="sm|md|lg"][data-orientation="horizontal|vertical"]` containing
`.msh-tabs__list[role=tablist]` of `.msh-tabs__tab[role=tab]` (optional `.msh-tabs__icon`, `aria-hidden`), then
the selected `.msh-tabs__panel[role=tabpanel]`.

- tab state attributes: `data-selected`, `data-hovered`, `data-pressed`, `data-focus-visible`, `data-disabled`
- the indicator is `::after` (3px, green 600; a 3 by 16 bar at the start edge when vertical); the list divider is
  an inset shadow
- the list scrolls horizontally when the tabs do not fit; the component sets `min-inline-size: 0` so it does
- focus is a 3px ring (`--msh-tabs-focus-width`) with a 1px white outer ring
- non-React consumers must implement the tabs pattern (roving tab index, arrows reversed in RTL)

## Table of contents

`nav.msh-toc[aria-label]` containing `.msh-toc__header` (`.msh-toc__eyebrow`, `aria-hidden` because the label
names the landmark; optional `.msh-toc__title`), then nested `ul.msh-toc__list > li > a.msh-toc__link`. The
current link has `aria-current="location"`.

- each nested list adds a 16px column (`--msh-toc-indent`) with a 2px guide line at its start
- the current bar is `::before` (3px, green 600) at the start edge; CanvasText in forced colours
- `TableOfContentsSpy` changes only `aria-current`; links stay plain in-page links

## Navigation header

`header.msh-nav-header[data-full-width?] > .msh-nav-header__content` holding, in order,
`button.msh-nav-header__toggle[aria-expanded][aria-controls]`, `.msh-nav-header__logo`,
`nav.msh-nav-header__nav[aria-label] > ul.msh-nav-header__list > li.msh-nav-header__item > a.msh-nav-header__link`,
and an optional `.msh-nav-header__actions`. The current link has `aria-current="page"`.

- 72px tall (`--msh-nav-header-block-size`), content capped at 1664px unless `data-full-width`
- the current link is filled green 600 with white semibold text and a 6px green 400 pill (`::after`) at the bottom
- below 960px the toggle shows and hides the `nav` (`:has()` on its `aria-expanded`); the toggle renders `hidden`
  until hydrated, so without JavaScript the links stay visible and wrap

## Second navigation header

`div.msh-second-nav[data-tone=gray|primary] > .msh-second-nav__content` holding
`nav.msh-second-nav__nav[aria-label] > ul.msh-second-nav__list > li > a.msh-second-nav__link` and an optional
`.msh-second-nav__actions`. It is a `div`, not a `header`: the page keeps one banner (ADR 0009). The current link
has `aria-current="page"` and is semibold.

- 40px tall including the 1px bottom divider (`--msh-second-nav-block-size`)
- `primary` sets the text, focus ring and divider through `--_text`, `--_focus` and the divider color

## Navigation drawer

`div.msh-nav-drawer[data-tone=white|gray|green]` holding an optional `.msh-nav-drawer__header` (`.msh-nav-drawer__brand`
plus end controls) and `nav.msh-nav-drawer__nav[aria-label] > ul.msh-nav-drawer__list`. Items are
`li > a.msh-nav-drawer__link` (`aria-current="page"`; disabled is a `span[aria-disabled]`), parents are
`li > details.msh-nav-drawer__group > summary.msh-nav-drawer__link` with a `ul.msh-nav-drawer__sublist`, and
dividers are `li[aria-hidden].msh-nav-drawer__divider`.

- 256px wide (`--msh-nav-drawer-width`), 72px header, 36px items, level 2 indented to 40px
- the selected label is green 700 on gray 200 (Figma green 600 is 3.84:1); on green the fill is white at 20% and a
  3px start bar marks it
- the modal wrapper is `.msh-nav-drawer-overlay > .msh-nav-drawer-modal > .msh-nav-drawer-dialog` in the
  `--msh-semantic-layer-modal` layer; it slides from the start edge (`:dir(rtl)` flips the keyframes) and honors
  `prefers-reduced-motion`

## Slideout menu

`.msh-slideout-overlay > .msh-slideout[data-tone=white|gray] > .msh-slideout__dialog`, a modal in the
`--msh-semantic-layer-modal` layer. The dialog holds `.msh-slideout__header` (optional `.msh-slideout__icon`,
`.msh-slideout__heading` with `.msh-slideout__title` and `.msh-slideout__description`, then the close button) and
`.msh-slideout__body` with an optional `.msh-slideout__actions` row and `div[role=group][aria-labelledby].msh-slideout__group`
elements, each with `.msh-slideout__group-label` and `ul.msh-slideout__list > li > .msh-slideout__item`
(`button` or `a`; `.msh-slideout__item-icon`, `.msh-slideout__item-label`, `.msh-slideout__trail`).

- 346px wide (`--msh-slideout-width`), 78px minimum header, rows 40px minimum
- groups after the first are separated by a 1px divider; the body scrolls natively
- slides from the start edge (`:dir(rtl)` flips the keyframes) and honors `prefers-reduced-motion`

## Theming

Override `--msh-*` variables on `:root` for a brand theme. To theme one subtree, override the variables the
component CSS consumes (semantic or component level). Overriding a primitive on a subtree does not recompute
variables derived from it at the root.

## Live regions

A button given `pendingLabel` renders a sibling `span[role=status].msh-visually-hidden` after itself, which
affects `:last-child` selectors. Pass `pendingLabel` before the pending state starts, or it may not be announced.
Screen readers often ignore a polite region inserted already filled: for polite messages, keep a container with
`role="status"` on the page and render the Alert into it.
