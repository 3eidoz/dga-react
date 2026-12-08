# Localization

- The application owns translations. Any i18n library works because text arrives as props.
- Set `lang` and `dir` on `<html>`; use `MashrabiyaProvider` (it wraps React Aria `I18nProvider`) when the locale differs from the browser or overlays must be themed on a subtree.
- React Aria takes keyboard direction from that locale, not from the DOM `dir` attribute, so the two must match.
- Forms use ARIA validation so error text is never the browser's own language.
- Phone numbers, identifiers and email use `inputDirection="ltr"`.
- Icons that show direction mirror; check marks, numbers and logos do not.

## Open, to verify against authoritative sources before implementing

Numerals (Arabic or Western per locale and field type), Umm al-Qura calendar support in `@internationalized/date`
against DGA expectations, Saudi telephone formats (CST), Riyal formatting and the U+20C1 sign (SAMA), national ID rules.
The "05XXXXXXXX" and ten digit examples in Storybook are illustrative, not validation rules.
