# ADR 0014: Notifications are inline; toasts live in a provider region with a per-provider queue

Status: proposed, 2026-12-10. Not accepted by the owner.
**Context:** Notification (FDB-002) and Notification Toast (FDB-003) have no Figma reading yet. ADR 0007 reserved a region in the provider and forbids a module-level queue. React Aria Toast exists in 1.22.1 but every export is `UNSTABLE_` (spike, 2026-12-10).
**Decision (proposed):**

1. Notification is an inline, persistent message built on the Alert family. Whether it is a variant of Alert or a separate component is decided by the Figma frame.
2. Toast is transient and renders in a region that `MashrabiyaProvider` mounts once. The queue is created per provider instance (`useState(() => new ToastQueue())`), not at module level, so server and client never share state.
3. The consumer adds a toast through a function the provider supplies (a hook), with a timeout that defaults to a value of at least 5 seconds (WCAG 2.2.1). A toast with an action, or an error the user must act on, does not auto-dismiss.
4. The `UNSTABLE_` React Aria exports are imported in one file only.
5. Toast is for confirmation of something the user just did. Anything the user must read or act on is a Notification or an Alert, not a toast.

**Tradeoffs:** React Aria makes each toast an `alertdialog` that can take focus, which is heavy for a transient message; the manual screen reader pass decides if that is acceptable. Unstable exports can change in a minor release. The provider becomes required for toasts (it stays optional for everything else). About 5.3 kB over DropdownInput, before our wrapper and CSS.
**Consequences:** moderate to reverse before 1.0 (the hook is API) and expensive after. If the Figma frame shows no queue, Toast moves to the deferred list and only Notification ships.
