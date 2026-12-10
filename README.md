# Mashrabiya UI

Unofficial React components aligned with the Saudi DGA Platforms Code design system.
Mashrabiya UI is a working name that has not been through a trademark search.

**Not affiliated with, endorsed by or maintained by the Saudi Digital Government Authority.**
**Not on npm.** Pre-release tarballs are attached to the [GitHub releases](https://github.com/3eidoz/mashrabiya-ui/releases). Open decisions, including the DGA permission request, are in [docs/implementation-status.md](docs/implementation-status.md).

Status: architecture proof of concept (design tokens, Button, TextInput, Textarea, Checkbox, Radio, DropdownInput, Tag, Card, Accordion, Breadcrumbs, Link, Alert).
Arabic: [README.ar.md](README.ar.md)

## Packages

| Package                     | Contents                                                                 |
| --------------------------- | ------------------------------------------------------------------------ |
| `@mashrabiya-ui/tokens`     | DTCG tokens, built to CSS custom properties, JS/TypeScript and JSON      |
| `@mashrabiya-ui/styles`     | Framework-independent CSS with a documented class and attribute contract |
| `@mashrabiya-ui/components` | React components (peer: React 18.3 or 19)                                |

All three are marked `private` so they cannot be published by accident.

## Install a pre-release

Each release attaches the three packages as tarballs. `styles` depends on `tokens`, so pin `tokens` to its tarball with `overrides` (npm) or `pnpm.overrides` (pnpm):

```json
{
  "dependencies": {
    "@mashrabiya-ui/components": "https://github.com/3eidoz/mashrabiya-ui/releases/download/v0.1.0/mashrabiya-ui-components-0.1.0.tgz",
    "@mashrabiya-ui/styles": "https://github.com/3eidoz/mashrabiya-ui/releases/download/v0.1.0/mashrabiya-ui-styles-0.1.0.tgz",
    "@mashrabiya-ui/tokens": "https://github.com/3eidoz/mashrabiya-ui/releases/download/v0.1.0/mashrabiya-ui-tokens-0.1.0.tgz"
  },
  "overrides": {
    "@mashrabiya-ui/tokens": "https://github.com/3eidoz/mashrabiya-ui/releases/download/v0.1.0/mashrabiya-ui-tokens-0.1.0.tgz"
  }
}
```

Then import `@mashrabiya-ui/styles/index.css` once and use the components. Pre-releases may change without notice.

## Develop

Requires Node 22.14+ (CI uses Node 24) and pnpm through Corepack.

```bash
corepack pnpm install
corepack pnpm build        # tokens, styles, components
corepack pnpm check        # format, lint, typecheck, unit and a11y tests
corepack pnpm storybook    # http://localhost:6006
corepack pnpm test:e2e     # builds Storybook, runs browser tests
corepack pnpm smoke:next   # installs packed tarballs into a temporary Next.js app
```

## Use

```tsx
import "@mashrabiya-ui/styles/index.css";
import { Alert, Button, TextInput } from "@mashrabiya-ui/components";
```

Set `lang` and `dir` on your document. Wrap the app in `MashrabiyaProvider` (`locale`, optional `direction`)
if the locale differs from the browser's, or to theme overlays on a subtree. No text is built in: every label is a prop.
IBM Plex Sans Arabic is referenced but not bundled; load it in your application.

## DGA asset library

`packages/assets` (`@mashrabiya-ui/assets`, private) holds icons, logos, images and fonts exported from the DGA Figma files, with a searchable manifest.
Browse it in Storybook under Assets > Browser. Use an icon with `<Icon icon={arrowLeft} label="Back" />` after `import arrowLeft from "@mashrabiya-ui/assets/icons/stroke/arrow-left-01"`.
Licensing decides what is committed. The icon set is committed on the owner's decision of 2026-12-10 while DGA has not answered the permission request and the upstream icon licence is unverified, so it blocks any public release.
Logos, template images, brand icons and proprietary fonts stay in the git-ignored `packages/assets/restricted/`. Original `.fig` files are never committed.
Update with `pnpm assets:sync`, verify with `pnpm assets:check`. Details: [docs/governance/dga-assets.md](docs/governance/dga-assets.md).

## License

MIT for the code. Read [NOTICE](NOTICE).
