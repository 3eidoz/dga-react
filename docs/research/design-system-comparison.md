# Design system benchmark

"V" verified on the project's pages on 2026-12-03, "K" background knowledge, not re-checked.

| System     | Architecture and distribution                             | Styling and tokens                   | Accessibility, i18n, RTL                       | Lesson adopted                                     | Status       |
| ---------- | --------------------------------------------------------- | ------------------------------------ | ---------------------------------------------- | -------------------------------------------------- | ------------ |
| GOV.UK     | CSS, JS and templates independent of React                | Sass                                 | strong research-led guidance                   | framework-neutral foundation, upgrade notes        | V            |
| NHS        | npm and compiled files; code and docs licensed separately | Sass                                 | WCAG focus                                     | separate code and asset licences                   | V            |
| USWDS      | CSS-first; React lives in other libraries                 | tokens, Sass                         | WCAG focus                                     | third-party ports lag, keep React in the same repo | K            |
| Carbon     | separate styles, react, web-components packages           | Sass tokens                          | RTL partial                                    | closest package split to ours                      | V (packages) |
| React Aria | unstyled hooks and components                             | any CSS; data attributes             | tested with major screen readers; RTL keyboard | behaviour primitive                                | V            |
| Radix      | unstyled primitives                                       | any CSS                              | WAI-ARIA                                       | viable alternative; do not mix two focus models    | V            |
| MUI        | monolithic React library                                  | runtime CSS-in-JS                    | RTL needs setup                                | avoid runtime styling                              | K            |
| Chakra     | React                                                     | styling engine changes across majors | good                                           | avoid engine lock-in                               | K            |
| Ant Design | very broad React                                          | runtime tokens                       | locales                                        | breadth is expensive to keep consistent            | K            |
| shadcn/ui  | copied source, Tailwind                                   | Tailwind                             | RTL via CLI rewrite                            | unsuitable for centrally updated compliance        | V (RTL)      |

Common practice we follow: three token tiers, logical properties, semver covering CSS and tokens, automated axe plus manual assistive technology testing, written deprecation policy.
Testing, visual regression, versioning and governance were not compared system by system.
