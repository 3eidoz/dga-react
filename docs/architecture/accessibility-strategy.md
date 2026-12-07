# Accessibility

Target: WCAG 2.2 AA (DGA's published floor is 2.1 AA). No certification is claimed.

| Layer                                                             | Covers                      | State            |
| ----------------------------------------------------------------- | --------------------------- | ---------------- |
| jsdom axe                                                         | names, roles, relationships | in place         |
| Playwright axe on built stories, both locales, 4 browser profiles | adds contrast               | in place         |
| Keyboard, focus, 320px reflow                                     | partial                     | in place         |
| Reduced motion, forced colors                                     | CSS present                 | not tested       |
| 200% and 400% zoom, text spacing, touch targets                   |                             | manual, not done |
| Screen readers                                                    |                             | manual, not done |

## Manual procedure (record date, versions, locale and result in the matrix)

1. Keyboard only: reach, operate and leave every control; focus always visible; order follows reading direction.
2. VoiceOver with Safari (macOS, iOS): Command+F5; read each story with VO+arrows and the rotor. Arabic voice installed.
3. NVDA with Firefox and Chrome (Windows): browse and focus mode; confirm labels, descriptions, errors, live messages.
4. TalkBack with Chrome (Android): swipe order, double tap activation, announcements.
5. Zoom 200% and 400%, text spacing override, reduced motion, Windows contrast themes.

Check specifically: pending button announcement, alert announcement, Arabic pronunciation of mixed Latin references.

The step-by-step script for the first pass on the Phase 2 components, with expected results per story, is [screen-reader-pass-a.md](../testing/screen-reader-pass-a.md).
Documentation site and examples will also be assessed with axe, Lighthouse and the DGA assessment criteria page.
