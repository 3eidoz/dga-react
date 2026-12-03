# Component standards

- Native element first; React Aria when behaviour is non-trivial.
- Style only through `msh-` classes and `data-*` attributes listed in styles/CONTRACT.md.
- No built-in user-facing text. Labels are props, and TypeScript requires them where an accessible name depends on them.
- Add "use client" only to files that use hooks, context or attach their own event handlers.
- Form fields default to `validationBehavior="aria"`, which overrides a React Aria `<Form validationBehavior="native">`. Set `"native"` on the field or group to block submission.
- An invalid field needs a visible message. In forced colours it is the only visible cue on a checkbox.
- `forwardRef` while React 18.3 is supported.
- Controlled and uncontrolled forms for inputs.
- Logical CSS properties only.
- No `dangerouslySetInnerHTML` or HTML sinks (lint rule). Components that accept URLs must pass them through `safeUrl`.

## Definition of done

Classification and sources recorded; states implemented; types documented; Arabic and English; RTL and LTR; keyboard;
unit, SSR and browser axe tests; Storybook story with limitations; 320px reflow; manual screen reader pass; matrix updated.
None of the implemented components meets this yet: manual screen reader testing is outstanding.
