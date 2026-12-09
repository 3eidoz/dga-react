# ADR 0011: File upload is UI only

Status: accepted by the owner on 2026-12-09.
**Context:** DGA File Upload (FRM-009) has a drop zone, a single and a multiple layout, and file rows with loading, uploaded and error states. A file upload touches security (untrusted names, types and sizes) and accessibility (drag and drop is a pointer-only gesture), and it is easy for a UI library to grow into a transport layer.
**Decision:**

1. A native `input type="file"` is always present, and a button opens it, so the keyboard and assistive technology path never depends on drag and drop (WCAG 2.5.7). Drag and drop is an addition.
2. The component is UI only: it shows files, shows status and calls back. It makes no network request. Transport, retry and per-file progress belong to the consumer and arrive as props on each file.
3. `accept`, `maxSize` and `maxFiles` are client hints for fast feedback, not security. The server must check type by content, size and count, and scan for malware. The docs and the story say so.
4. File names are untrusted text. They render as text only, inside `bdi` so a mixed-direction name cannot reorder the text around it, and are never used in a URL or an HTML sink.
5. Announcements ("2 files added", "removed") are strings from the consumer. The component only provides a polite status region.
6. A per-file error message is linked to its row with `aria-describedby`.
7. The drop zone uses native drag events, not React Aria `DropZone`.

**Tradeoffs:** consumers write their own upload code. Native drop handlers add no bytes; React Aria `DropZone` was measured at 20.6 kB over DropdownInput, and the keyboard path is the button in both cases.
**Consequences:** reversible, because the transport boundary is the prop interface and the drop handlers can be swapped for `DropZone` without changing it. A consumer that wants the library to upload needs a separate package, not a flag here.
