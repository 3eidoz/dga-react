# DGA asset library

Status: **in use on a private repository. Committed icons are a release blocker until licensing is confirmed.**
Owner: Ahmed Eid. Package: `@mashrabiya-ui/assets` (`packages/assets`, private, not published).

## Purpose and policy

The library keeps every reusable DGA asset (icons, logos, images, fonts) in one place with a manifest, so components and pages can find and use them without anyone reading Figma files by hand. The policy is the asset rule in `CLAUDE.md`, quoted here:

> Never commit original `.fig` files. Export, organize, and maintain all reusable DGA artwork, icons, illustrations, and fonts within the project, subject to their licensing and redistribution permissions. Make these assets available for browsing, searching, previewing, and selection across the project.

> Assets live in `packages/assets` (manifest, licenses, exported files). Licensing decides what is committed: `packages/assets/licenses.json`. Restricted assets stay in the git-ignored `packages/assets/restricted/`. Never assume public availability in Figma grants redistribution rights. Update the library with `pnpm assets:sync` and verify it with `pnpm assets:check`.

This replaces the earlier rule "never commit `.fig` files, DGA artwork, icons or fonts". The change is recorded in the decision log below.

## Licensing status

Read this before relying on any committed asset.

- DGA has not answered the permission request ([dga-permission-request.md](dga-permission-request.md), risk R1 in [../risk-register.md](../risk-register.md)). That request, as drafted, asks about design values and icons; it does not cover logos.
- The icon names follow the Hugeicons naming scheme. Risk R6 ("Icon licensing (Hugeicons Pro)") is open, and the upstream licence of the set is **unverified**.
- On 2026-12-10 the owner decided to commit the DGA icon set anyway. That is a decision to proceed on a private repository, not a settled right. Both questions (DGA permission and the upstream icon licence) must be resolved before any public release, so the committed icons block a release.
- The repository is not published. Public availability of the Figma files does not grant redistribution rights.
- Original `.fig` files are never committed. They are git-ignored, and `pnpm assets:check` fails if one is tracked.

## What is committed and what is restricted

`packages/assets/licenses.json` holds the rules. The first matching rule wins. `redistributable: true` means the asset is committed; `false` means it is written only to the git-ignored `packages/assets/restricted/` on the machine that ran the sync.

| Asset                                                         | Rule                          | Result                                  | Why                                                          |
| ------------------------------------------------------------- | ----------------------------- | --------------------------------------- | ------------------------------------------------------------ |
| IBM Plex Sans Arabic, IBM Plex Sans, Inter (fonts)            | `open-fonts`                  | committed, with `OFL.txt`               | SIL OFL 1.1, copied from the Fontsource npm packages         |
| Other fonts                                                   | `local-and-unavailable-fonts` | restricted or unavailable               | Proprietary or unverified                                    |
| Icons in the Brands and Cryptocurrency categories             | `third-party-brand-icons`     | restricted                              | Company and coin trademarks                                  |
| DGA and Vision 2030 logos                                     | `dga-and-vision-logos`        | restricted                              | Brand marks, not covered by the request for design values    |
| Template imagery (photos, artwork, placeholder company logos) | `template-imagery`            | restricted                              | Authors and licences are not stated in the files             |
| All other icons                                               | `dga-icons-owner-approved`    | committed (`unverified-owner-approved`) | Owner decision of 2026-12-10, see the licensing status above |

`manifest.json` records the rule's `license` and `restrictions` on every asset, and a `status` of `available`, `restricted` or `unavailable`.

## Layout

```
packages/assets/
  icons/<stroke|solid>/<slug>.svg     24px, monochrome icons use currentColor
  logos/  images/                     committed only if a rule allows it
  fonts/<family>/                     woff2 files and OFL.txt
  fonts/fonts.css                     generated @font-face rules
  manifest.json                       generated, do not edit
  licenses.json                       licensing rules, edited by the owner
  restricted/                         git-ignored, local only
  dist/icons/                         generated ES modules (pnpm build)
```

Manifest fields per asset: `id`, `type`, `name`, `slug`, `figmaName`, `figmaId`, `category`, `variant`, `format`, `width`, `height`, `monochrome`, `directional`, `keywords` (`en`, `ar`), `source`, `hash`, `bytes`, `license`, `restrictions`, `status`, `path`. The top level also has `aliases` (old id to new id) and `sources` (size and mtime of each `.fig` file).

## Add or update assets

The sync reads the `.fig` files in place. It needs them on your machine; CI and fresh clones do not have them.

1. Put the `.fig` files in `~/Downloads/DGA/figma`, or set `DGA_FIGMA_DIR`, or pass `--source <dir>`.
2. Preview with `pnpm assets:sync --dry-run`. It reads and compares and writes nothing.
3. Read the report (below). If it lists removed or renamed assets, nothing was written; decide whether the change is intended.
4. Run `pnpm assets:sync`. Add `--allow-breaking` only after reviewing removals and renames. Add `--force` to re-read every file; by default a `.fig` file whose size and mtime match the manifest is skipped.
5. Run `pnpm assets:check`, then `pnpm build` (regenerates `dist/icons`).
6. Commit the changed files under `packages/assets`. Never stage anything under `restricted/` or any `.fig` file.

The report is printed as JSON:

| Field                        | Meaning                                                                                                           |
| ---------------------------- | ----------------------------------------------------------------------------------------------------------------- |
| `filesRead` / `filesSkipped` | `.fig` files re-read and files skipped as unchanged                                                               |
| `added`, `modified`          | New asset ids, and ids whose content hash changed                                                                 |
| `renamed`                    | `old -> new` pairs, matched by Figma id or identical content. The old id is kept in `aliases`                     |
| `removed`                    | Ids that no longer exist in a file that was read. Their files are deleted on a successful run                     |
| `duplicates`                 | Exact copies (same type, variant, content and name), counted once                                                 |
| `failures`                   | Assets or files that could not be processed: unreadable `.fig`, logos with unsupported paints, missing font files |
| `written`                    | Files whose content changed on disk                                                                               |
| `counts`                     | Totals by status and type                                                                                         |

Breaking changes are removals and renames, because code may import the old id. Without `--allow-breaking` the run prints them, exits with code 2 and writes nothing. A rename keeps an alias so existing references still resolve. A `.fig` file that fails to read keeps its previous assets, so a failure never shows up as a removal. Failures do not stop the run; fix or accept each one.

## Browse and select

Run `pnpm storybook` and open Assets > Browser (`Assets/Browser`). It offers search by name, category and keywords in English and Arabic, filters, size and color previews, light and dark backgrounds, copy of the name, path, usage code and SVG, download, and a badge on restricted assets. The browser reads `manifest.json`, so it reflects the last sync.

## Use assets

### Icons

```tsx
import { Icon } from "@mashrabiya-ui/components";
import arrowLeft from "@mashrabiya-ui/assets/icons/stroke/arrow-left-01";

<Icon icon={arrowLeft} label="Back" />;
```

`Icon` draws inline SVG, works in Server Components and takes `size` (a number of pixels or a CSS length; default 1.5rem). Monochrome icons follow the text color. The raw file is available as `@mashrabiya-ui/assets/icons/stroke/arrow-left-01.svg`. Restricted icons exist only on the machine that synced them, because `pnpm build` generates a module for them only there.

### Logos and images

Both are restricted today, so they exist only under `packages/assets/restricted/` on the owner's machine. Reference them from local code or stories only, and do not commit files that depend on them. If a rule later makes a logo or image committed, it appears in the manifest with `status: "available"` and a path you can import.

### Fonts

Import the generated CSS once, then name the family:

```css
@import "@mashrabiya-ui/assets/fonts/fonts.css";

body {
  font-family: "IBM Plex Sans Arabic", "IBM Plex Sans", system-ui, sans-serif;
}
```

`fonts.css` is generated by the sync and contains one rule per committed face, in this shape:

```css
@font-face {
  font-family: "IBM Plex Sans Arabic";
  font-style: normal;
  font-weight: 400;
  font-display: swap;
  src: url("./ibm-plex-sans-arabic/400-normal-arabic.woff2") format("woff2");
  unicode-range: /* copied from the Fontsource package */;
}
```

## Fonts that cannot be exported

A `.fig` file stores family names only, never font files, so fonts cannot be extracted. IBM Plex Sans Arabic, IBM Plex Sans and Inter are copied from the Fontsource packages under the SIL OFL 1.1 and committed with the licence text. These are listed as `unavailable` in the manifest: the DGA "Saudi" typeface, Euclid Circular A, SF Pro Text, SF Compact Text and Display, Segoe UI, Product Sans, Eudoxus Sans, plus IBM Plex Mono and Roboto Mono (open licences, but not bundled; add them from Fontsource if needed).

## Install restricted assets locally

- Logos, template images and the Brands and Cryptocurrency icons: run `pnpm assets:sync` on a machine that has the `.fig` files. They are written to `packages/assets/restricted/`. A fresh clone has none of them, and the browser shows them as "restricted, not installed".
- Fonts you legitimately hold: put `woff2`, `woff`, `ttf` or `otf` files in `packages/assets/restricted/fonts/<Family>/` and run `pnpm assets:sync`. They appear as restricted local fonts.

## Change a licensing decision

1. The owner decides. Nobody else changes what is committed.
2. Edit the matching rule in `packages/assets/licenses.json`: `license`, `redistributable` and `restrictions`. Rules are tried in order and the first match wins, so a narrower rule must come before a broader one.
3. Run `pnpm assets:sync`. Moving an asset from restricted to committed (or back) changes its `path`, and files are written or removed accordingly. Moving assets back to restricted does not remove them from git history; if they were already pushed, treat that as an incident and raise it with the owner.
4. Run `pnpm assets:check`.
5. Add a row to the decision log below, and update risk R1 or R6 if the decision changes them.

## Accessibility

- Decorative icon (next to visible text that already says the same thing): leave `label` out. The icon gets `aria-hidden` and is skipped by assistive technology.
- Meaningful icon (an icon-only button, a status shown only by an icon): pass `label` in the page language. The icon gets `role="img"` and `aria-label`. For an icon-only button, put the accessible name on the button or pass `label` to the icon, not both.
- Images need alt text that describes what they convey, or an empty alt when decorative. Logos get the organization name as alt text.
- RTL: icons flagged `directional` in the manifest (arrows, back, forward, undo and similar, detected from the name) mirror automatically in right-to-left pages. Override with `mirror={true}` or `mirror={false}`. Icons that show a real object (a clock, a logo) must not mirror. The directional flag is a name heuristic, so check icons that point somewhere but have an unusual name.
- Icons are monochrome and use `currentColor`, so contrast follows the surrounding text color.

## Verification

`pnpm assets:check` runs without Figma files and is part of `pnpm check`. It fails when a `.fig` file or anything under `packages/assets/restricted/` is tracked, when an id is duplicated, when a committed asset has no licence decision or is missing from disk, when a file size differs from the manifest, when a file exists that the manifest does not list, or when an alias points to a missing id.

Limits of the check: it does not verify upstream licences, and it cannot tell whether a licence decision is correct. That stays an owner decision.

## Known limits

- Vector logos support solid and linear gradient fills. Image, radial, angular and diamond fills are not approximated: they are reported under `failures` as `unsupported paint` and skipped. A node with several stacked fills uses its first visible fill.
- Arabic keywords come from a curated map, so many icons have few or none. English keywords come from the asset names.
- The `directional` flag comes from name matching, not from the artwork.
- The sync needs the owner's `.fig` files. Nobody else can regenerate restricted assets.
- Restricted assets are absent from fresh clones, CI and the published Storybook.

## Decision log

| Date       | Decision                                                                                                                                                                                                                                              | Owner     | Open follow-up                                                                                   |
| ---------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------- | ------------------------------------------------------------------------------------------------ |
| 2026-12-10 | Commit the DGA icon set. Replace the rule "never commit `.fig` files, DGA artwork, icons or fonts" with the rule in `CLAUDE.md`. Original `.fig` files, logos, template images, brand and cryptocurrency icons and proprietary fonts stay out of git. | Ahmed Eid | DGA has not answered (R1). Upstream icon licence unverified (R6). Both block any public release. |
