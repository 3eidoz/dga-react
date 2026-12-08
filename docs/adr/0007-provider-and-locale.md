# ADR 0007: One optional provider for locale, direction and the overlay container

Status: proposed. The owner accepted the optional provider on 2026-12-08 (D6); the rest needs approval. Full reasoning: docs/plans/phase3-plan.md section 4.
**Decision:** a small client `Provider` takes `locale` and `direction`, wraps React Aria's `I18nProvider`, and sets `lang` and `dir` on the overlay container. Nothing else: no global store, no registry. Component state stays local and controlled or uncontrolled through props. Date Picker numerals follow the locale string given here (D5).
**Tradeoffs:** the provider is a client boundary (children passed through stay server components). React Aria's own translated strings stay in the bundle; the spike showed removing them saves about 2 kB.
**Consequences:** without it, an Arabic page whose browser locale is English gets English screen reader strings and mismatched keyboard direction; the docs must say so. A future Toast region mounts here, not in a module-level queue. Moderate to reverse once adopted.
