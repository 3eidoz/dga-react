"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";

const noSubscribe = () => () => {};

/**
 * The disclosure button that shows the header links below 960px. It renders `hidden` on the server and appears
 * once hydrated, so without JavaScript the links are never hidden behind a button that cannot work.
 */
export function NavigationHeaderToggle({ label, controls }: { label: string; controls: string }) {
  // false on the server and during hydration, then true: React re-renders once, without setState in an effect.
  const mounted = useSyncExternalStore(
    noSubscribe,
    () => true,
    () => false,
  );
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!open) return;
    // Escape closes from anywhere in the header, then focus goes back to the button (ADR 0008).
    const header = ref.current?.closest("header");
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setOpen(false);
      ref.current?.focus();
    };
    header?.addEventListener("keydown", onKey);
    return () => header?.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <button
      ref={ref}
      type="button"
      className="msh-nav-header__toggle"
      hidden={!mounted}
      aria-expanded={open}
      aria-controls={controls}
      onClick={() => setOpen((value) => !value)}
    >
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        aria-hidden="true"
        focusable="false"
      >
        <path d={open ? "M7 7l10 10M17 7L7 17" : "M4 7h16M4 12h16M4 17h16"} />
      </svg>
      <span className="msh-visually-hidden">{label}</span>
    </button>
  );
}
