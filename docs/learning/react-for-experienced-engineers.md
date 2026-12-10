# React for experienced engineers (learned through this repository)

## Mental model

A component is a function from props and state to a description of UI. React calls it again when state changes and applies the difference to the DOM.
Compared with server templates (Twig): rendering happens repeatedly and can run on both server and client, so render code must be pure.

## Milestone 1: concepts in the code

| Concept                                          | Where                             | Point                                                                                                           |
| ------------------------------------------------ | --------------------------------- | --------------------------------------------------------------------------------------------------------------- |
| Props typed as an extension of native attributes | `button.tsx`                      | consumers keep every HTML attribute                                                                             |
| Discriminated union                              | `alert.tsx` `Dismiss`             | the compiler rejects a close button without a name                                                              |
| `forwardRef`                                     | all three                         | a ref is an escape hatch to the DOM node; React 19 allows `ref` as a prop, 18 does not                          |
| Controlled and uncontrolled                      | `TextInput` tests                 | controlled: your state is the source of truth, like server-validated form state. Uncontrolled: the DOM holds it |
| Composition                                      | `TextInput`                       | React Aria's `TextField` shares ids through context so label, input and error link themselves                   |
| Server and client components                     | `alert.tsx` vs `button.tsx`       | "use client" marks a boundary. Props crossing it must be serializable, so a server page cannot pass `onClick`   |
| Local state                                      | `alert.stories.tsx` `Dismissible` | state lives in the lowest component that needs it                                                               |
| No effects in the library                        | whole package                     | derive during render; effects synchronize with outside systems (the Storybook decorator sets `dir` on `<html>`) |
| Hydration                                        | `ssr.test.tsx`                    | server and client markup must match; avoid `Date.now()`, random ids (use `useId`) and `window` in render        |

## Milestone: Dropdown Input

| Concept                      | Where                        | Point                                                                                                                          |
| ---------------------------- | ---------------------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| Compound components          | `dropdown-input.tsx`         | `DropdownInput` owns the trigger, popover and list; the consumer supplies only `DropdownItem` children                         |
| Narrowing a props type       | `Omit<SelectProps, ...>`     | `selectionMode`, `placeholder`, `className` and `style` are removed so the public API cannot drift from the contract           |
| Render props                 | `SelectValue` child function | the library passes state (`isPlaceholder`, `selectedText`) into your function, so you pick the markup without owning the state |
| Required string, not default | `placeholder: string`        | a built-in "Select" would ship untranslated text; making the prop required moves that to the compiler                          |
| Portals                      | `Popover`                    | the list renders outside the field's DOM subtree, so CSS that targets descendants of `.msh-dropdown` cannot style it           |
| Text derived from children   | `DropdownItem` `textValue`   | children are typed as `string` so one value serves the closed field, type-ahead and the accessible name                        |

Pitfall specific to this milestone: a native `<select>` is one element with browser behaviour. This one is a button plus a listbox in a popover, so keyboard, focus return and form submission are behaviour you now depend on a library for. The e2e tests check them in three browsers and in both directions.

Exercise 6: add `selectionMode="multiple"`. Decide what the closed field shows with five selections, and what that does to the `children: string` rule above.

## Milestone: Tag

| Concept                       | Where                                   | Point                                                                                                                             |
| ----------------------------- | --------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| Server component by omission  | `tag.tsx` (no `"use client"`)           | no state, no handlers, no hooks: the file runs only on the server and ships no JavaScript for the component itself                |
| Union with `never` fields     | `Content` type                          | `icon` requires `label`, and `children` cannot be combined with `icon`. The compiler rejects an unnamed icon-only tag             |
| Optional boolean to data attr | `data-outline={outline \|\| undefined}` | React renders `false` as `data-outline="false"`; `undefined` removes the attribute, so CSS can test presence                      |
| Slots as plain props          | `startIcon`, `endIcon`                  | the library does not bundle an icon set (licensing), so the consumer passes any element and the component only sizes and hides it |
| Native element first          | `span`, no role                         | a status label is not a control. Adding `role` or `tabindex` would create a tab stop that does nothing                            |

Pitfall: colour alone must not carry the status. Every tone here has a text label, and the icon-only form requires a hidden text label for the same reason.

Finding to discuss: Figma's `on-color` tag (white text on a 20% white fill) fails 4.5:1 on the brand green. Following a design faithfully and meeting WCAG can conflict, so the matrix records the deviation instead of silently changing the colour.

Exercise 7: build the removable (interactive) tag as a new component. Decide which element it is, what its accessible name is, and what announces the removal. Start from the live region example on the DGA page.

## Milestone: Card

| Concept                            | Where                               | Point                                                                                                                   |
| ---------------------------------- | ----------------------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| Compound components, no context    | `card.tsx`                          | the parts are plain components that share only CSS classes. No provider is needed because nothing shares state          |
| Required prop instead of a default | `CardTitle` `level`                 | the correct heading level depends on the page outline, which the component cannot know. A default would be a silent bug |
| Dynamic element type               | `createElement(\`h${level}\`, ...)` | a string tag name is valid for `createElement`; the typed `level` union keeps it to `h2` to `h6`                        |
| Component factory                  | `part()`                            | five identical wrappers from one function. Set `displayName`, or they appear as "Part" in React DevTools                |
| Spread order                       | `aria-hidden={...} {...props}`      | props listed before the spread are defaults the caller can override; props after it cannot be overridden                |
| Scope by type                      | docs and matrix                     | the spec has three card types. Building only the static one and recording the rest is a decision, not an omission       |

Pitfall: a card that is entirely clickable is not one `div` with `onClick`. It needs one real link inside it (stretched with CSS) so keyboard and screen reader users get a link. The contract says so and the component does not offer it.

Exercise 8: implement the selectable card by composing `Card` with the existing `Checkbox`. Decide where the click target is, what the accessible name of the checkbox is, and how the selected state is shown without relying on colour alone.

## Milestone: Accordion

| Concept                         | Where                                    | Point                                                                                                                                 |
| ------------------------------- | ---------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| Client component by need        | `accordion.tsx` (`"use client"`)         | open and closed is state, and the library's hooks need the client. Compare with `Tag` and `Card`, which have none                     |
| Controlled and uncontrolled     | `expandedKeys` and `defaultExpandedKeys` | the same two modes as a text input: pass `expandedKeys` plus `onExpandedChange` and you own the state, otherwise React Aria does      |
| Styling by ancestor attributes  | `data-size` on the group                 | the group sets a few CSS variables from its attributes and the items read them. No React context is needed to share a size            |
| Behaviour you do not write      | `DisclosureGroup`                        | `aria-expanded`, `aria-controls`, the heading and button pairing and keyboard activation come from the library, and tests assert them |
| Reordering without changing DOM | `order: -1` on the chevron               | the leading icon is a visual change only, so the reading and tab order stay the same                                                  |

Pitfall: opening and closing is not animated here on purpose. Animating height means measuring the DOM, which brings effects and layout reads, and it needs a `prefers-reduced-motion` rule. Decide whether the design needs it before adding it.

Finding to discuss: the website's accessibility text for the Card was copied from this page. Treat vendor documentation as a source to verify, not as ground truth.

Exercise 9: add an arrow-key behaviour that moves focus between accordion headers (Up, Down, Home, End). Decide whether it belongs in `Accordion` or should stay out, given that the spec asks only for Tab, Enter and Space.

## Milestone: Breadcrumbs

| Concept                      | Where                           | Point                                                                                                                              |
| ---------------------------- | ------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| Context for a derived fact   | `CurrentContext`                | "this is the last item" is known to the parent, not the item. A context passes it down without `cloneElement`                      |
| Working with `children`      | `Children.toArray`              | it gives a stable array with keys, so the parent can fold, slice and wrap items. Prefer it to `children.map`                       |
| Composition over reuse       | `BreadcrumbItem` renders `Link` | URL sanitising stays in one place. A new component gets safe URLs by composing the old one                                         |
| Callback refs                | focus after expanding           | the folded button is removed from the DOM, so focus would drop to the page. A ref callback focuses the first revealed link         |
| Why not `useEffect` for that | the same                        | an effect would run after paint and need state to say "focus now". A ref callback runs when the element mounts, which is the event |
| Logical CSS for direction    | `:dir(rtl)` on the separator    | the chevron points at the end of the line. One rule mirrors it, with no `dir` prop passed into React                               |
| Opt-in behaviour             | folding needs `expandLabel`     | without an accessible name the button would be unusable, so the type makes the feature impossible to enable by accident            |

Pitfall: `aria-label` on a landmark is the only name a screen reader gives the navigation. A page with several `nav` elements and no names gives a list of identical "navigation" entries, so `label` is required.

Finding to discuss: Figma shows a menu for the folded items, and the website says the trail expands. Without a Menu component, the second is the smaller and safer choice, and the matrix records the gap.

Exercise 10: build the compact mobile form (a link to the previous page with an arrow). Decide whether it is a second component, a `Breadcrumbs` prop, or a CSS container query on the same markup, and what a screen reader hears in each.

## Milestone: Button variants

| Concept                           | Where                                | Point                                                                                                                                             |
| --------------------------------- | ------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| Evolving a public type            | `ButtonProps` interface to type      | an `interface` cannot extend a union, so adding the icon-only form meant changing it to a `type`. Exports kept the same name                      |
| The cost of a discriminated union | the Storybook `Playground` story     | Storybook's `args` are all optional and do not fit the union, so the story passes props one by one. Consumers writing a wrapper hit the same wall |
| Optional prop as a mode switch    | `isSelected` undefined, true, false  | undefined is "not a toggle", false is "toggle, off". `aria-pressed={undefined}` renders nothing, `false` renders "false". Three states, not two   |
| Backward compatible additions     | `startIcon`, `onColor`, new variants | every addition is optional with the old behaviour as the default, so existing callers compile and render the same                                 |
| CSS custom property fallbacks     | `var(--_fg-hover, var(--_fg))`       | one hover rule serves every style. Only `transparent` defines `--_fg-hover`; the others fall back to their normal colour                          |
| Specificity and order             | selected, hover and disabled rules   | equal specificity is decided by source order, so disabled is written last. `:not(:disabled)` stops a later colour rule overriding it              |

Pitfall: `aria-pressed` and a state that changes the meaning are not the same thing. A button that opens a menu or marks the current page is not a toggle. Setting `isSelected` on it would tell a screen reader something false.

Exercise 11: add the Figma `Destructive` modifier to `secondary-outline`. Decide whether it is a new variant name, a `destructive` prop that combines with `variant`, or a different mechanism, and what each choice does to the type and the CSS.

## Milestone: Text Input variants

| Concept                     | Where                            | Point                                                                                                                                                     |
| --------------------------- | -------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Conditional wrapper element | `text-input.tsx` control wrapper | the wrapper renders only when an addon or icon is given, so existing fields keep the same DOM and the same CSS                                            |
| Decorative content          | `aria-hidden` on addon and icon  | a prefix is not part of the accessible name. If a unit matters to a screen reader user it belongs in the label, which is a content decision               |
| Moving the box outward      | `.msh-field__control`            | with an addon the border and focus ring move from the input to its container, and `:focus-within` replaces `:focus`                                       |
| Intrinsic size in flex      | `inline-size: 0` plus `flex: 1`  | an input's default `size` gives it a minimum content width. Firefox and WebKit let that widen the field past a 320px container; Chromium did not          |
| Contrast and a checker      | disabled addon                   | a dimmed disabled label is exempt from the contrast rule, but only when it is the control's own text. Our decorative span was not, so we left it undimmed |

Pitfall: a test that passes in one engine says little about layout. The 320px reflow failure appeared only in Firefox and WebKit.

Exercise 12: add an `endIcon` to TextInput (for example a clear button). Decide whether it is decorative or interactive, and what that does to `aria-hidden`, focus order and the control's `:focus-within` styling.

## Milestone: Alert variants

| Concept                        | Where                              | Point                                                                                                                                                  |
| ------------------------------ | ---------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| A slot instead of a prop list  | `actions?: ReactNode`              | the Alert does not know about Buttons. The caller passes them, so any variant, count or link works and the Alert stays free of Button's types          |
| Order of children is behaviour | actions after the dismiss button   | Tab follows DOM order, so the close button comes before the message actions. A visual reorder with CSS would not change that, which is the point       |
| One variable, two jobs         | `--_title` and the new `--_text`   | the title colour and the icon colour used to share one variable. The white style needs them different, so the variable was split instead of overridden |
| Layout that wraps by itself    | `flex-wrap` with `flex-basis:100%` | the actions row drops under the message without a grid or a wrapper element, and the Alert without actions renders as before                           |

Pitfall: a string with an apostrophe inside a single-quoted literal is a syntax error, and Prettier reports it before TypeScript does. Reword the text or use a template literal.

Exercise 13: make the actions row accept a primary `Button` and check what happens to Tab order and to the stacked layout under 40rem. Then decide whether the Alert should clamp the number of actions in its type, and what it costs a caller who needs three.

## Milestone: field appearance on Textarea and Dropdown

| Concept                         | Where                                  | Point                                                                                                                                                           |
| ------------------------------- | -------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Extract on the third use        | `FieldAppearance` in `field-parts.tsx` | one copy of a union is a detail, two is a coincidence, three is a type that belongs in one place. The type and the attribute mapping now live next to the label |
| A feature that costs no CSS     | `.msh-field[data-appearance]`          | Textarea and the Dropdown trigger already share `.msh-field__input`, so one data attribute was the whole styling change                                         |
| A test finds what a story hides | placeholder on `filled-darker`         | the Text Input stories had no placeholder, so its 4.34:1 contrast passed unseen. The new Dropdown story showed one and axe failed it                            |
| Verify before you assume        | matrix note on the fill colours        | last milestone the two fills were an unverified owner choice. Reading the Textarea frame confirmed #f3f4f6 and #fcfcfd, so the note changed                     |

Pitfall: a colour pair that passes on one background can fail on another. Check every state a token lands on, not just the one you designed it for.

Exercise 14: write a Text Input story that shows a placeholder on each appearance and confirm axe passes. Then add a unit test that fails if someone removes the `--_placeholder` override.

## Milestone: expandable and selectable Card

| Concept                           | Where                                    | Point                                                                                                                                                             |
| --------------------------------- | ---------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Splitting by rendering mode       | `card-interactive.tsx` beside `card.tsx` | `Card` has no `"use client"` and stays a server component. Anything with state goes in a separate file, so the cheap component does not pay for the expensive one |
| Reuse by composition              | `SelectableCard` wraps `Checkbox`        | the card is one checkbox: name, description, validation and keyboard come from the component that already has them                                                |
| CSS reads state it cannot be told | `:has(input:checked)`                    | an uncontrolled checkbox keeps its state in the DOM, so a prop on the wrapper would go stale. The stylesheet asks the input instead                               |
| Stretched hit area                | `::after { inset: 0 }` on the label      | one real control and a pseudo-element covering the card, the standard whole-card pattern. The cost: interactive content inside the card sits under it             |
| Order is behaviour                | toggle row before the panel              | Tab and reading order come from the DOM, so the panel follows the button that controls it, even where the design draws it above                                   |
| Tests that match the design       | `card.click({ position })`               | Playwright refuses to click an element something else covers. The stretched label covers the description on purpose, so the test clicks the card itself           |

Pitfall: a heading cannot sit inside a `label`. A selectable card's title is label text, so it is not in the heading outline. If the page needs the heading, use an expandable card or a whole-card link instead.

Exercise 15: add `onChange` handling to a grid of `SelectableCard`s that keeps the selected ids in one state array. Decide between a `CheckboxGroup` around the cards and per-card state, and say what each does to the accessible group name.

## Milestone: the Destructive modifier

| Concept                             | Where                                      | Point                                                                                                                                                     |
| ----------------------------------- | ------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Modifier or new variant             | `destructive` prop beside `variant`        | five styles times red would have been five new names. A boolean that combines with `variant` keeps the list short and the CSS says one thing per selector |
| Making an invalid pair a type error | `Tone` union in `button.tsx`               | `neutral` and `danger` take `destructive?: never`, so `variant="neutral" destructive` fails to compile. Figma has no such button, so nobody can ship one  |
| Keeping the old name                | `variant="danger"`                         | removing it would break callers for no gain, so it stays and is documented as primary plus destructive                                                    |
| Overriding by order                 | destructive block after the on-color block | both set the same custom properties at the same specificity, so the later block wins. On-color pairs get one more attribute to outrank the general rule   |
| A token must exist first            | red 300 and 400                            | the build failed until the two primitives existed. A token reference that cannot resolve stops the whole build, which is what you want                    |

Pitfall: when two rules set the same variable at equal specificity, source order decides, and moving a block silently changes the result. Group modifiers after the rules they override and say so in a comment.

Exercise 11 was this modifier. The library now has one answer (a prop, with a type that refuses `neutral`). If you built your own, compare the two: what does yours do for the pair the design does not allow?

## Milestone: Foundations pages in Storybook

| Concept                            | Where                                           | Point                                                                                                                                                                   |
| ---------------------------------- | ----------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Pages generated from build outputs | `stories/foundations/data.ts`                   | the colour, type and spacing pages import `@mashrabiya-ui/tokens/json`, and the overview imports the traceability matrix, so a new token or status appears with no edit |
| Deriving a public name             | `flatten()`                                     | a token path `color.green.600` becomes `--msh-color-green-600`; the page shows the same name the stylesheet uses, so a reader can copy it                               |
| Painting the variable, not a value | `--sg-color: var(--msh-...)` on the swatch chip | the chip follows a theme override. Writing the hex inline would show the default even after a consumer changed it                                                       |
| Custom properties in `style`       | `{ "--sg-size": ... } as CSSProperties`         | React passes unknown `--*` keys through to the element, but the type has no such keys, hence the cast                                                                   |
| JSON imports and side-effect CSS   | `resolveJsonModule`, `stories/css.d.ts`         | TypeScript 6 checks that `import "./x.css"` resolves; Vite bundles it, so the declaration only tells the checker the import is real                                     |
| Tests that catch drift             | "the icons page lists exactly the glyphs..."    | the page copies the SVG paths from two components, so an e2e test compares them with what the components render. A copy without such a test goes stale silently         |
| Direction isolates                 | dates in the Arabic text of `content.ts`        | `2026-11-08` has no letters, so in RTL it showed as `08-11-2026`. U+2066 and U+2069 keep its order without changing the sentence                                        |

Pitfall: a docs page that hard-codes what the library ships is a second source of truth, and it will be wrong after the next change. Read the build output or test the copy against the real thing.

Exercise 16: add a dark-mode column to the colour page. Decide where the dark values come from (there are none yet: roadmap backlog item 7), how a reader switches modes, and what the contrast ratios should be computed against in each mode.

## Milestone: overlay foundation (Phase 3 Wave 1)

| Concept                               | Where                                        | Point                                                                                                                                                                      |
| ------------------------------------- | -------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Portals                               | `UNSTABLE_portalContainer` on `Popover`      | an overlay is rendered into another DOM node but stays in the React tree: context and events still flow from where it was written, while CSS inherits from where it lands  |
| Context for a value, not state        | `OverlayContainerContext` in `provider.tsx`  | a provider passes one element down; components read it with a hook. No store, no re-render storm, because the value changes once                                           |
| `useState` as a ref callback          | `ref={setContainer}`                         | a `useRef` change does not re-render, so consumers would keep the body. Storing the element in state re-renders them once it exists                                        |
| Wrapping an unstable upstream API     | `useOverlayContainer()`                      | the `UNSTABLE_` prop appears in our code only next to that hook, so an upstream rename is a one-file change                                                                |
| Defaults derived from a parent        | `useLocale()` inside `I18nProvider`          | direction comes from the locale unless a prop overrides it; the inner component exists because a hook reads the nearest provider above it, never one in the same component |
| Slot props through `Focusable`        | `tooltip.tsx`                                | React Aria merges `onFocus`, `aria-describedby` and a ref into the child; the child must spread props onto its DOM node and forward the ref, or the tooltip never opens    |
| A type narrower than the runtime      | `children as ReactElement<..., string>`      | `Focusable` is typed for DOM elements only, but works with any component that forwards; the cast is local, commented and covered by a test that checks `aria-describedby`  |
| Render props for `close`              | `actions={(close) => ...}` in `modal.tsx`    | the dialog owns its open state; a function child receives `close` so buttons inside can end it without the page holding state                                              |
| Async focus restore                   | `waitFor` in `modal.test.tsx`                | React Aria returns focus on the next frame after closing; asserting synchronously tests timing, not behaviour                                                              |
| Slots in compound components          | `Text slot="label"` and `slot="description"` | React Aria wires `aria-labelledby` and `aria-describedby` from slots, so the trail is announced without ids written by hand                                                |
| Testing what assistive tech can reach | `trigger()` captured before opening          | while a menu or modal is open, the rest of the page is hidden from the accessibility tree, so role queries stop finding the trigger                                        |

Pitfall: a provider placed inside an element with `transform`, `filter` or `contain` traps `position: fixed`, so overlays rendered into it are positioned and clipped by that ancestor. Body mount avoids it, which is why the provider is optional.

Exercise 17: render a `DropdownInput` inside `<div style="--msh-semantic-surface-default: lightyellow">`, once with and once without `MashrabiyaProvider`. Predict which popover turns yellow, then check in Storybook and explain using the two trees (React and DOM).

## Milestone: native navigation (Phase 3 Wave 2)

| Concept                                     | Where                                            | Point                                                                                                                                                                                                                                                                                                                                                    |
| ------------------------------------------- | ------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Server components by default                | `pagination.tsx` has no `"use client"`           | link mode passes only strings and a function called during render, so it renders on the server and works without JavaScript; button mode needs a client parent                                                                                                                                                                                           |
| Discriminated unions for modes              | `getHref` or `onPageChange`                      | each branch sets the other to `never`, so passing both, or neither, is a type error rather than a runtime surprise                                                                                                                                                                                                                                       |
| Pure helpers, tested alone                  | `paginationRange()`                              | the tricky part (when to collapse pages) is a pure function with table tests; the component only maps its output to markup                                                                                                                                                                                                                               |
| An API that prevents a WCAG fail            | `pageLabel(text, page)`                          | given only the number, a consumer wrote Western digits into the name while showing Arabic-Indic ones (2.5.3 Label in Name); passing the visible text fixes it by design                                                                                                                                                                                  |
| Composition over configuration              | `Footer`, `FooterGroup`, `FooterLegal`           | the footer takes `Link` and `Button` elements instead of arrays of objects, so consumers keep full control of each link and the library adds no prop for every attribute                                                                                                                                                                                 |
| `Children.toArray` for list items           | `FooterGroup`                                    | each child is wrapped in an `li` with a stable key; `toArray` also drops `null` and flattens fragments, so conditional links do not leave empty items                                                                                                                                                                                                    |
| `min-inline-size: 0` on flex and grid items | `.msh-tabs`, `.msh-tabs__list`                   | an item may not shrink below its content by default, so an `overflow: auto` child never scrolls and the page grows instead; the browser test at 320px caught it, jsdom cannot                                                                                                                                                                            |
| Server shell, client island                 | `TableOfContents` and `TableOfContentsSpy`       | the list renders on the server; the island only computes `currentHref` and re-renders the same component, so the markup is identical before and after hydration                                                                                                                                                                                          |
| Effects that subscribe                      | `IntersectionObserver` in the spy                | the effect returns `disconnect`, and its dependency is a joined id string rather than the `items` array, so a new array with the same ids does not resubscribe                                                                                                                                                                                           |
| Hydration-gated progressive enhancement     | `NavigationHeaderToggle`                         | the button renders `hidden` on the server and unhides once hydrated (`useSyncExternalStore` with a server snapshot of `false`, not `setState` in an effect), so before JavaScript loads (or if it fails) the links are visible instead of trapped behind a button that does nothing; CSS `:has()` reads `aria-expanded`, so state lives in one attribute |
| Native elements before components           | `NavigationDrawerGroup`                          | a parent row is `details` and `summary`: keyboard, `aria-expanded` semantics and no-JavaScript behavior come from the browser, so the group is a server component and only the modal wrapper is a client island                                                                                                                                          |
| Logical direction in CSS                    | `.msh-nav-drawer-overlay`, `:dir(rtl)` keyframes | `justify-content: flex-start` follows the writing direction, so the panel lands on the right in Arabic with no `[dir]` branch; only the slide animation needs `:dir()`, because `translate` is physical                                                                                                                                                  |
| Composing, not copying                      | `NavigationDrawer` wraps `NavigationDrawerNav`   | the same panel is a docked sidebar or the modal's content, so the markup and the tests are shared                                                                                                                                                                                                                                                        |
| Render props for an escape hatch            | `SlideoutMenu` `children(close)`                 | an item has to close the panel it lives in, but the panel owns the open state; passing `close` through a function child avoids a context or a ref, at the cost of one more type (`ReactNode` or a function)                                                                                                                                              |
| A test for a property of the whole page     | `patterns-page-shell--page`                      | landmark rules (one banner, unique labels, nothing outside a landmark) cannot be checked on one component, so one story composes them and axe runs the landmark rules on it; the count of navigations differs by width because a collapsed `nav` leaves the accessibility tree                                                                           |
| Same shape, different semantics             | `SlideoutMenuGroup` vs `FooterGroup`             | both are a heading plus a list built with `Children.toArray`, but the slideout group is `role="group"` named by its label because it sits inside a dialog, not a page outline                                                                                                                                                                            |

Pitfall: WebKit on macOS does not stop on links with Tab unless the user turns that on. A keyboard test that passes in Chromium can fail there for a reason that is not a bug; know the platform before you "fix" the component.

Exercise 18: add an `aria-label` to the ellipsis instead of hiding it, and argue with a screen reader in hand whether it helps or adds noise.

Exercise 19: the header toggle listens for Escape on the whole `header`. Move the listener to the button only and find, with the keyboard, which case breaks.

Exercise 20: Figma's selected drawer item failed contrast twice (white and green tones). Write the contrast check as a unit test over the token values, so the next palette change fails loudly instead of in the browser run.

Exercise 21: both overlay panels (drawer and slideout) copy the same animation CSS. Extract the shared part, then decide whether per-component CSS files can still be imported alone. What does the one-file-per-component rule cost here?

Exercise 22: the styles build now throws when a stylesheet reads a `--msh-*` variable that neither `base.css` nor the file defines. Break it on purpose with a typo in a token name to see the message, then find a case the check cannot catch (hint: a variable set by JavaScript at runtime).

## Milestone: first Wave 3 component, a server-only ProgressBar

`progress-bar.tsx` has no "use client" and no hooks except `useId`, which is allowed in a server component and gives the label and helper text stable ids that match between server and browser. The fill width travels as a CSS custom property (`--_value`) in the `style` prop, so React sets one value and the stylesheet decides how it is used. An indeterminate bar is the absence of a value, not a flag: `value` undefined means no `aria-valuenow`. The discriminated union on `status` makes helper text required whenever a colour-only state would otherwise be the only signal.

Exercise 23: the success fill had to be darkened because white 12px text on `#079455` fails 4.5:1. Compute the contrast ratio by hand from the two relative luminances, then change `value-text` to dark instead and compare which choice keeps the bar readable in forced colors.

Second Wave 3 component, `ProgressIndicator`: a compound server component cannot share state through context (context needs a client component), so each step takes its own `status` instead of reading its index from the parent. The number in each circle is not React at all: a CSS counter on the list counts the steps, and `:lang(ar)` switches the counter style to Arabic-Indic digits. Choosing CSS for that kept the component free of props like `index` and `locale`.

Exercise 24: add an optional `href` to `ProgressIndicatorStep` so completed steps can link back. Decide what happens to `aria-current`, to focus order and to the `statusLabel` text, and say which of those parts would force the component to become a client component (hint: none of them should).

Third Wave 3 component, `RadialStepper`: the ring is an SVG circle whose arc length is one prop-derived string, `strokeDasharray`, on a path declared `pathLength="100"` so the value is a plain percentage and no circumference maths is needed. Direction is CSS, not JavaScript: `:dir(rtl)` flips the SVG so the arc runs with the reading direction. The arc is `aria-hidden` and the same fact is the required `progressText` string, which is the pattern for any graphic that carries information: the text is the source of truth and the picture is decoration.

Exercise 25: the 40px ring was too small for "2 of 4" and the text wrapped over the arc. Compare three fixes (smaller text, a shorter string such as "2/4", moving the text beside the ring) and say which one changes the component's API and which only changes CSS.

Fourth Wave 3 component, `FileUpload`, is the first controlled component with no state of its own for its data: the consumer owns the `files` list and the component only reports events (`onFilesAdded`, `onFilesRejected`, `onRemove`). The one piece of internal state is `dragging`, which is pure presentation. Two details worth knowing: resetting `input.value` after `onChange` is what lets the same file be chosen twice, and the native input is hidden with a button calling `input.click()`, so the keyboard path is a real button rather than a styled `label`. File names are untrusted: they go in as React text children inside `bdi`, never as HTML, and the unit test proves a name containing an `img` tag renders as text.

Exercise 26: add a `maxFileCount` message to `onFilesRejected` so the consumer can say "3 of 5 files added". Decide whether the component or the consumer should build that sentence, and say what ADR 0011 point 5 implies.

First Wave 4 component, `DatePicker`: the interesting design choice is what crosses the API. React Aria wants `DateValue` objects, but the component takes and returns plain `YYYY-MM-DD` strings, so a consumer never imports the date library and the value works in a form, in JSON and in a server component. Two React details: the calendar is chosen by wrapping the picker in `I18nProvider` with a `-u-ca-` locale extension (a context override, scoped to this subtree), and `toString()` on a Hijri date returns the Gregorian ISO string, so the hidden form input needs no conversion. The test for "does not pick the calendar from the locale" exists because Node and a browser can disagree about the `ar-SA` default, which would be a hydration mismatch.

Exercise 27: the day segment accepts 30 in a 29 day Hijri month and does not commit it. Write a failing test that shows it, then decide where a fix belongs: in this component (a wrapper that clamps), upstream in React Aria, or in the docs as a known limit. Argue the tradeoff.

Second Wave 4 component, `Table`: the lesson is how to split one component across the server and client boundary. Everything with no state (`Table`, rows, cells, a sort header that is a link) has no `"use client"`, so it renders on the server. Only the parts with handlers or an effect (`TableSortHeaderCell`, the checkboxes) live in `table-interactive.tsx`. A server file must not pass a function to a client one, which is why the link version of sorting exists: it needs no function at all. Two smaller points: `indeterminate` is a DOM property with no HTML attribute, so the checkbox sets it in an effect on the input's ref; and the table never sorts or selects for itself, so the consumer owns that state and passes `sort` and `selected` down (controlled, as in `FileUpload`).

Exercise 28: `TableRow` takes `selected` but a screen reader only hears the checkbox. Argue why `aria-selected` is not used here (ADR 0012 point 3), and what would have to change if the table became a `grid`.

First Phase 4 component, `Notification`: a case for extracting a helper instead of copying it. `Alert` already kept focus when its close button removed it (collect the neighbours, remove, refocus after commit). `Notification` needs the same behaviour, so it moved to `dismiss-focus.ts` and takes the container as a parameter, where it used to find it through a hard-coded class. The Alert tests still pass, which is the proof the move was safe. The other lesson is in the ADR, not the code: the first draft called Notification an Alert variant, and reading the Figma frame showed a different shape, so it became its own component. Decide shape from the design source before choosing the component boundary.

Exercise 29: both components render a `role` only when told to. Explain why a `role="status"` set on a region that is inserted already filled is often not announced, and write the smallest page structure that makes a later notification announce reliably.

Second Phase 4 component, `Toast`: state that lives outside React. A `ToastQueue` is a plain object that components subscribe to, so `useToast` can be called from any event handler and the provider owns one queue per instance (`useState(() => new ToastQueue())`, not a module global, so two providers and server renders never share toasts). The region is portaled to `body`, which means context and inherited CSS stop at the portal: the provider reads the overlay class and locale and copies them onto the region.

Exercise 30: why would a module-level queue break server rendering and test isolation? Then explain why a toast with action buttons must not auto dismiss (WCAG 2.2.1 timing) and where that rule is enforced in `toast.tsx`.

Phase 4 Wave 2 starts with `Rating`: a case for choosing semantics before drawing. Five stars look like one thing, but entering a score and showing an average are different jobs, so there are two components. The input is a radio group (native radios give the arrow keys, the form value and the screen reader pattern for free) and only the display has half values. The fill is derived: filled state comes from one number, the hovered star or the value, so no star holds its own state.

Exercise 31: a half star is reachable in the display but not in the input. Argue why a keyboard cannot reach it without a second control, and sketch an API that would add half values later without a breaking change.

`SearchBox` is a lesson in progressive enhancement. The component is a real `<form role="search" action method>`, so a server page can render it and it works with JavaScript off; `onSearch` is opt in and only then stops the browser submit. The clear button uses React Aria's `isEmpty` render prop instead of a CSS rule, so an empty field has no clear button in the DOM and a jsdom test can see that.

Exercise 32: add a `defaultValue` read from the URL's `q` parameter in a Next.js server page and pass it to `SearchBox`. Explain why the component can stay uncontrolled and still show the query after a full page load.

The suggestions layer is a controlled-input lesson. The component owns no data: you pass `suggestions` for the current text and refilter in `onChange`, so React's one rule (state flows down, events flow up) does the work a fetching component would hide. One real surprise: React Aria stops the browser submit on Enter while the list is open, so the component searches itself in that case and checks `aria-activedescendant` to tell a highlighted suggestion from typed text.

Exercise 33: wire `SearchBoxWithSuggestions` to a debounced fetch. Where do the loading state and a stale response (the user typed again) belong, and why not inside the component?

The asset library is a lesson in data versus components. Each icon is a tiny module that exports plain data (`{ width, height, paths }`), and one `Icon` component draws any of them. A bundler can then drop every icon you do not import, which 8,800 React components could not do as cheaply, and the same data renders in a Server Component. The decorative or meaningful choice stays in one place: no `label` means `aria-hidden`, a `label` means `role="img"`.

Exercise 34: `directional` icons mirror in right-to-left pages by CSS (`:dir(rtl)`), not by a second drawing. List three icons that must not mirror even though they point somewhere (a clock hand, a logo, a play button on a video timeline), and say what the `mirror` prop gives a consumer who disagrees with the manifest.

## Pitfalls

A timer after an event is a window in which the page is wrong: `useTabStop` fixed the tab stops in a `setTimeout` after focus, and a fast second Tab ran inside that window (an intermittent Chromium failure, fixed on `fix/radio-tab-stop-flake`). Do the work in the event itself when the state it needs is already settled; defer only when it is not (form reset). A flaky test is usually a real race the test happens to be fast enough to hit, so reproduce it before you retry it. Mutating state; keys from array indexes; effects used to compute values; premature `useMemo`; assuming "use client" means "not rendered on the server" (it is).

## Exercises (implement yourself, then ask for review)

1. Add `secondary-solid` and `transparent` Button variants from Figma. Practise tokens, union types, one test each.
2. Read `textarea.tsx`, `text-input.tsx` and `field-parts.tsx`. Argue for or against merging the two components behind a `multiline` prop.
3. Explain why `checkbox.tsx` needs its own context for validation and `radio.tsx` does not. Then predict how their keyboard behaviour differs and check it in Storybook.
4. Try to get a script URL past `safeUrl`. Add each attempt to `safe-url.test.ts`.
5. In the Next.js smoke page, add a client form with state; then move submission to a Server Action and explain what moved across the boundary.

Review criteria: public API, accessible name, RTL, tests that assert behaviour, no unnecessary state or effects.

## Roadmap

| Stage          | React and TypeScript                                              | Next.js and platform                               |
| -------------- | ----------------------------------------------------------------- | -------------------------------------------------- |
| Phase 2        | rendering, state, events, composition, generics                   | server vs client components                        |
| Phase 3        | context, refs and focus, `useId`, portals, `useSyncExternalStore` | hydration debugging, streaming                     |
| Phase 5        | performance profiling                                             | App Router, forms and Server Actions, i18n routing |
| Phase 6 onward | API review and deprecation                                        | release engineering                                |
