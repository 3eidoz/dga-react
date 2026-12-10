# Phase 4 Wave 0 spike report (2026-12-10)

Mashrabiya UI is unofficial and not affiliated with, endorsed by or certified by DGA. Every number below was measured on 2026-12-10 with `scripts/spike-phase4-wave0.mjs`, using the same method as the Phase 3 spike (minified ES build with Vite, React external, gzip, increment over DropdownInput at 61.9 kB). Not part of CI.

## Sizes

| Candidate                                          | Alone, gzip kB | Added to DropdownInput, kB |
| -------------------------------------------------- | -------------- | -------------------------- |
| Toast (ToastRegion, Toast, ToastContent, queue)    | 22.1           | 5.3                        |
| SearchField (plain search form)                    | 20.9           | 2.6                        |
| SearchField + Autocomplete + ListBox (suggestions) | 59.8           | 8.3                        |
| ComboBox (reference for the Combobox extension)    | 68.8           | 13.0                       |
| RadioGroup (Rating as radios)                      | 19.5           | 2.0                        |
| Slider (Rating as slider, reference)               | 15.8           | 5.3                        |
| ProgressBar (reference for Loading)                | 5.3            | 1.3                        |

Reading: none of these needs a new bundle tier. A plain search form costs about 2.6 kB over the existing DropdownInput tier, suggestions about 8.3 kB, Toast about 5.3 kB. These are React Aria costs only; our wrapper code and CSS are not included, as in the Phase 3 report. Rating as radios is the cheapest option and the library already ships `Radio`.

## Toast behaviour (probe, jsdom, React 19, react-aria-components 1.22.1)

- All Toast exports carry the `UNSTABLE_` prefix in 1.22.1 (`UNSTABLE_ToastRegion`, `UNSTABLE_Toast`, `UNSTABLE_ToastContent`, `UNSTABLE_ToastQueue`). Use them from one file, as ADR 0006 does for the portal APIs.
- A `ToastQueue` created inside the provider with `useState(() => new ToastQueue())` works. The React Aria docs show a module-level queue; ADR 0007 forbids that, and a per-provider queue avoids it. Not tested: two providers on one page.
- Server render of an empty region produced an empty string, so it adds nothing to the HTML and has no hydration difference for an empty queue.
- After `queue.add`, the region renders `role="region"` with `aria-label="1 notification."` (a built-in string, so it follows the provider locale), and each toast is `role="alertdialog"` with `aria-modal="false"`, `tabindex="0"`, and the content in a `role="alert"` element. A close button with `slot="close"` gets the label "Close".
- Not tested: timeout pause on hover and focus, focus return after dismissal, forced colours, Arabic strings, announcement timing with real screen readers.

## What this changes in the plan

- Section 5 of the plan: Toast and Search Box suggestions are measured; neither needs an owner exception.
- ADR 0014 uses a per-provider queue, not a module-level one.
- A toast is an `alertdialog` that takes focus, which is heavy for a transient message. The ADR must say when to use a toast and when to use an inline Notification.

## Not done

The Figma readings. The `.fig` exports are not in the places searched (the repository by design, Downloads, Documents, Desktop), so no frame for Notification, Toast, Rating, Search Box, Filtration, Loading, Skeleton or the templates has been read. Those rows stay `not assessed` in the matrix.
