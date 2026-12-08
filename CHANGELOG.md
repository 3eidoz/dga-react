# Changelog

## 0.1.0 (2026-12-08), pre-release

First tagged pre-release. Not on npm: the three packages are attached to the GitHub release as tarballs. Unofficial; not affiliated with or endorsed by DGA.

- Tokens: every opaque Figma primitive colour (gold and lavender families and the missing steps added), 40 alpha colours as `color.alpha.<family>.<percent>`, and shadows xl, 2xl and 3xl.
- Storybook Foundations pages: an overview of every traceability matrix row, colour system, typography, spacing and radius, elevation and icons, each compared with the Figma Foundations file.
- Alert: closing it moves focus to the next focusable element, or the previous one, instead of dropping it to the page.
- Fixed: TextInput addon text such as "+966" kept the page direction and showed as "966+" in Arabic. It is now wrapped in `bdi`.
- Storybook: Button PendingOnPress and Alert LiveAlerts stories, and a manual screen reader test script (`docs/testing/screen-reader-pass-a.md`).

- `pnpm size` measures every export (the list comes from `dist/index.js`), reports the increment over DropdownInput, and fails CI when a budget in `scripts/size-budgets.json` is exceeded, an export has no budget, or a budget is stale. Options: `--suggest`, `--json`, `--compare`.
- Button: `destructive` modifier on primary, secondary-solid, secondary-outline, subtle and transparent (not on neutral). Red 300 and 400 added to the primitive colours.
- ExpandableCard and SelectableCard (the other two Figma Card types), with hover, focus and disabled states.
- Textarea and DropdownInput: `appearance` (outline, filled-darker, filled-lighter). On filled-darker the placeholder is darker, because the default grey measured 4.34:1.
- Alert: `appearance="white"` and an `actions` row (stacks full width on narrow screens).
- TextInput: `appearance` (outline, filled-darker, filled-lighter), `addonStart`, `addonEnd` and `startIcon`.
- Fixed: a quick second Tab could move to the next radio instead of leaving a radio group with nothing checked, in Chromium. The tab stop is now corrected on focus, not in a timer after it.
- Button: `secondary-solid` and `transparent` styles, `onColor`, `isSelected` (toggle), `startIcon`, `endIcon` and icon-only (`icon` with `label`).
- Breadcrumbs and BreadcrumbItem (nav, ordered list, current page, optional fold).
- Accordion and AccordionItem (React Aria disclosure group, three sizes, flush, leading or trailing icon).
- Card, CardMedia, CardIcon, CardContent, CardTitle, CardTags, CardActions (default type only).
- Tag (static, six tones, outline, rounded, three sizes, icon slots).
- DropdownInput and DropdownItem (single selection).
- Radio and RadioGroup.
- Checkbox and CheckboxGroup.
- Link and Textarea components, and the `safeUrl` URL sanitiser.
- Proof of concept: design tokens, framework-independent styles, Button, TextInput, Alert, Storybook, tests.
