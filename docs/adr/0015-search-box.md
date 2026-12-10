# ADR 0015: Search Box is a search form first; suggestions are an opt-in layer

Status: accepted by the owner on 2026-12-10, as written.
**Context:** Search Box (FRM-012) and Filtration (FRM-014) were read from the Figma export on 2026-12-10 (readings in the matrix): Search Box is a text field with a leading search icon, a clear icon and a trailing icon and no submit button or suggestions list; Filtration is a 320px panel that needs Chip, Slider and Number Input, which are not built. Suggestions are a combobox, the hardest ARIA pattern in the library. Measured 2026-12-10: SearchField about 2.6 kB over DropdownInput, SearchField with Autocomplete and a listbox about 8.3 kB.
**Decision:**

1. The base component is a form with `role="search"`, a labelled text input of type search, a clear button and a submit button. It works as a plain GET form without JavaScript when given `action`.
2. Suggestions are a second layer, enabled by a prop, built on the DropdownInput listbox and popover. The consumer passes the suggestions and filters them; the component fetches nothing (same rule as ADR 0011).
3. The result count is announced through a consumer-supplied status string, in a polite live region.
4. Filtration waits for its Figma frame. Until the frame says what it filters, it is not built.

**Build note (2026-12-10):** the base form shipped first, with the trailing icon as the submit button (Figma draws none). The suggestions layer is a separate step; the matrix row stays In progress until it ships.
**Revision (2026-12-10, during the build):** point 2 said suggestions are enabled by a prop. A prop on `SearchBox` would put the combobox code in every consumer of the plain form, which is the opposite of the tradeoff below, so suggestions ship as a separate export, `SearchBoxWithSuggestions`, built on React Aria `ComboBox` with the same popover and list look as DropdownInput. The consumer still passes and filters the suggestions.
**Tradeoffs:** a second layer adds an API surface that must stay compatible with a later Combobox (COM-002, about 13 kB over DropdownInput). Keeping the base component free of suggestions means the cheap case stays cheap.
**Consequences:** reversible for the base form, moderate for the suggestions API. A manual screen reader pass on the suggestions is required before it is called done.
