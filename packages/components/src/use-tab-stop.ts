import { useEffect, type RefObject } from "react";

/**
 * Internal. React Aria's tab stop can end up on no radio, or on one the browser skips: when the value is
 * empty, matches no option or belongs to a disabled one, and after a value is cleared or a form is reset.
 * The group is then unreachable with Tab (WCAG 2.1.1). This derives `tabindex` from what is actually
 * checked. WebKit still skips the group while a disabled radio is checked, as it does for plain HTML radios.
 */
export function useTabStop(container: RefObject<HTMLElement | null>) {
  // After every render: a controlled value can change what is checked without touching any attribute.
  useEffect(() => sync(container.current));

  useEffect(() => {
    const root = container.current;
    if (!root) return;
    const observer = new MutationObserver(() => sync(root));
    observer.observe(root, { subtree: true, childList: true, attributeFilter: ["tabindex", "disabled"] });
    // Focus moves and form resets change the answer without necessarily mutating anything.
    // A form reset is not finished when its event fires, and `activeElement` is not settled during
    // focusout, so those wait for the browser and React.
    let timer: ReturnType<typeof setTimeout> | undefined;
    const later = () => {
      clearTimeout(timer);
      timer = setTimeout(() => sync(root));
    };
    // Focus entering is different: `activeElement` is already the new radio, and the answer must be right
    // before the next key press. Chromium treats a group with nothing checked as one stop per radio, so
    // until this runs a quick second Tab lands on the next radio instead of leaving the group.
    const now = () => sync(root);
    const page = root.ownerDocument;
    root.addEventListener("focusin", now);
    root.addEventListener("focusout", later);
    page.addEventListener("reset", later, true);
    return () => {
      observer.disconnect();
      root.removeEventListener("focusin", now);
      root.removeEventListener("focusout", later);
      page.removeEventListener("reset", later, true);
      clearTimeout(timer);
    };
  }, [container]);
}

function sync(root: HTMLElement | null) {
  if (!root) return;
  const radios = [...root.querySelectorAll<HTMLInputElement>('input[type="radio"]')];
  const enabled = radios.filter((radio) => !radio.disabled);
  const checked = radios.find((radio) => radio.checked);
  const focused = enabled.find((radio) => radio === root.ownerDocument.activeElement);
  // Checked and enabled: that one. A disabled radio checked: lend the stop to the first enabled one.
  // Nothing checked: the focused one, so Tab leaves the group. Otherwise leave every radio tabbable and
  // the browser makes the group a single stop.
  const stop = checked ? (checked.disabled ? enabled[0] : checked) : focused;
  for (const radio of enabled) {
    const tabIndex = !stop || radio === stop ? "0" : "-1";
    // Writing an unchanged value would wake the observer again.
    if (radio.getAttribute("tabindex") !== tabIndex) radio.setAttribute("tabindex", tabIndex);
  }
}
