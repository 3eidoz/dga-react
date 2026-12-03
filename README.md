# DGA React (working name)

Unofficial React components aligned with the Saudi DGA Platforms Code design system.

**Not affiliated with, endorsed by or maintained by the Saudi Digital Government Authority.**
**Not published. Do not publish until the open decisions in [docs/implementation-status.md](docs/implementation-status.md) are closed.**

Status: architecture proof of concept (design tokens, Button, TextInput, Alert).
Arabic: [README.ar.md](README.ar.md)

## Packages

| Package                 | Contents                                                                 |
| ----------------------- | ------------------------------------------------------------------------ |
| `@dga-react/tokens`     | DTCG tokens, built to CSS custom properties, JS/TypeScript and JSON      |
| `@dga-react/styles`     | Framework-independent CSS with a documented class and attribute contract |
| `@dga-react/components` | React components (peer: React 18.3 or 19)                                |

All three are marked `private` so they cannot be published by accident.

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
import "@dga-react/styles/index.css";
import { Alert, Button, TextInput } from "@dga-react/components";
```

Set `lang` and `dir` on your document. Wrap the app in React Aria's `I18nProvider` if the
locale differs from the browser's. No text is built in: every label is a prop.
IBM Plex Sans Arabic is referenced but not bundled; load it in your application.

## License

MIT for the code. Read [NOTICE](NOTICE).
