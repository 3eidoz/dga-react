# Figma Foundations reading (2026-12-08)

What the Figma Foundations and Icons files define, compared with the tokens package at the time of reading. The Storybook Foundations pages summarise this under "Compared with Figma"; update both when the export or the tokens change.

Mashrabiya UI is unofficial and not affiliated with, endorsed by or certified by DGA. The `.fig` files are not in the repository and nothing from them is redistributed: this file records names and values read from them, as the traceability matrix does.

## Sources

| File                                         | Export date (`meta.json`) |
| -------------------------------------------- | ------------------------- |
| Foundations - Platforms Code (Community).fig | 2026-11-08                |
| Icons - Platforms Code (Community).fig       | 2026-11-08                |

Method: the canvas was decoded (kiwi schema), then local variables, paint, text and effect styles were read and compared by value with `packages/tokens/dist/tokens.json`. The Foundations file has 40 variable collections, but only 7 hold variables (the rest are empty leftovers): Primitives 245, Themes 366 (Light and Dark), Spacing 104 (Desktop, Tablet, Mobile), Typography 46, Widths 12, Radius 8, Containers 3.

## Colour

- At the reading, every one of the 53 palette colours in the tokens package equalled a Figma primitive; none differed in value.
- Names differ: `green` is Figma `Primary-SA-Flag` (step 600 is `600-primary`), `success` is `Green`, `warning` is `Yellow`; `neutral`, `red`, `blue`, `white` and `black` keep their Figma names.
- Missing at the reading (45 of 98 opaque primitives): Secondary Gold (12 steps), Tertiary Lavender (12), Neutral 900, Red 500 and 950, Yellow, Green and Blue 100, 300, 400, 500, 900 and 950. Also 40 alpha colours (white, black and brand green from 0 to 100 per cent, and 10 and 20 per cent of red, yellow, blue and green).
- Added on 2026-12-08, generated from the decoded variables: all 45 as `color.gold`, `color.lavender` and new steps of the existing families, and the 40 alpha colours as `color.alpha.<family>.<percent>` (`white`, `black`, `green` for the brand, `red`, `warning`, `blue`, `success`). The tokens package now holds all 98 opaque primitives and all 40 alpha colours, with Figma's values.
- Figma's Themes collection holds 366 semantic variables in Light and Dark modes. The tokens package has 38 semantic tokens and no dark mode (roadmap backlog item 7).

## Typography

- Family IBM Plex Sans Arabic for display and text, as in the tokens package.
- Sizes and line heights match all 12 steps, 10/14 to 72/90.
- Weights: regular, medium, semibold and bold match. Figma also has italic variants of each.
- Figma also defines paragraph spacing per size (equal to the font size, 12 for 2xs) and underlined text styles. Neither is a token here.
- 71 text styles. Three Display Semibold styles (lg, md and sm) use Inter, not IBM Plex Sans Arabic: treated as an error in the file.

## Spacing, radius, layout

- Radius: none 0, xs 2, sm 4, md 8, lg 16, xl 24, full 9999 all match. Figma adds `card-radius` 16.
- Spacing: the tokens package matches Figma from 0 to 64px (including 2px). Figma also has 6px and 80, 96, 128, 160, 192, 224, 256, 320, 384, 480, 560, 640, 720, 768, 1024, 1280, 1440, 1600 and 1920px.
- Widths: xxs 320 to 6xl 1920, and `paragraph-max-width` 720. Containers: maximum width 1280, padding 32 on desktop and 16 on mobile. Not tokens here.

## Effects

- Shadows xs, sm, md and lg match exactly, layer by layer.
- Shadows xl (0 8 8 -4 at 3% plus 0 20 24 -4 at 8%), 2xl (0 24 48 -12 at 18%) and 3xl (0 32 64 -12 at 14%), all `#101828`, were missing at the reading and were added on 2026-12-08.
- Not in the tokens package: backdrop blurs sm 8, md 16, lg 24 and xl 40.

## Icons

- The Icons file has 4,406 icons on its ICONS page, each a component set with a Stroke and a Solid variant, in about 60 category frames (largest: Business, Editing, Communication, Brands, Gestures, Arrows). A MISC ICONS page holds social, payment, flag and featured icons.
- The library ships none of them. The project does not redistribute DGA icons; the icon set decision is roadmap backlog item 6.
