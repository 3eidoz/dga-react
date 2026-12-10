/**
 * Removing the focused close button drops focus to the page, and screen readers then restart from the top.
 * Collect the neighbours before the consumer removes the message: the ones after it first, then the ones before it,
 * nearest first. Once React has committed the removal (the timeout), focus the first that accepts focus, but
 * only if focus was lost, so a consumer that moved focus itself keeps its choice. Calling focus() and checking
 * it took is what skips disabled, hidden and inert elements.
 */
export function dismissAndKeepFocus(button: HTMLButtonElement, root: Element, onDismiss: () => void) {
  const after: HTMLElement[] = [];
  const before: HTMLElement[] = [];
  for (const el of document.querySelectorAll<HTMLElement>(
    "a[href],button,input,select,textarea,[tabindex]",
  )) {
    if (el.tabIndex < 0 || root.contains(el)) continue;
    if (root.compareDocumentPosition(el) & Node.DOCUMENT_POSITION_FOLLOWING) after.push(el);
    else before.unshift(el);
  }
  onDismiss();
  setTimeout(() => {
    const active = document.activeElement;
    if (active && active !== document.body && (active !== button || button.isConnected)) return;
    for (const el of [...after, ...before]) {
      el.focus();
      if (document.activeElement === el) return;
    }
  });
}
