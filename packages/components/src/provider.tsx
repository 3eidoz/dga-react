"use client";

import { createContext, useContext, useState, type ReactNode } from "react";
import { I18nProvider, useLocale } from "react-aria-components";
import { cx } from "./cx.js";

// The element overlays render into. `undefined` means React Aria's default, the end of document.body.
const OverlayContainerContext = createContext<Element | undefined>(undefined);

const OverlayClassContext = createContext<string | undefined>(undefined);

/** Internal. The provider's `overlayClassName`, for components that React Aria portals itself (the toast region). */
export function useOverlayClassName(): string | undefined {
  return useContext(OverlayClassContext);
}

/**
 * Internal. Pass the result to React Aria's `UNSTABLE_portalContainer`. The prop is unstable upstream, so every
 * use goes through this hook (ADR 0006).
 */
export function useOverlayContainer(): Element | undefined {
  return useContext(OverlayContainerContext);
}

export interface MashrabiyaProviderProps {
  /** BCP 47 locale, for example `ar-SA` or `en-US`. Sets React Aria's strings, keyboard direction and numerals. */
  locale: string;
  /** Defaults to the direction of `locale`. Set it only when the page direction differs from the locale. */
  direction?: "ltr" | "rtl";
  /**
   * Added to the overlay container. Put a theme class here when the theme is set on a subtree rather than
   * `:root`, so overlays pick it up.
   */
  overlayClassName?: string;
  children: ReactNode;
}

/**
 * Optional (ADR 0007). Without it, React Aria uses the browser locale and overlays render at the end of the body,
 * outside any themed or `dir` subtree. With it, overlays render into a container inside the provider that carries
 * `lang` and `dir`, so subtree variables reach them.
 */
export function MashrabiyaProvider({
  locale,
  direction,
  overlayClassName,
  children,
}: MashrabiyaProviderProps) {
  return (
    <I18nProvider locale={locale}>
      <OverlayRoot direction={direction} className={overlayClassName}>
        {children}
      </OverlayRoot>
    </I18nProvider>
  );
}

function OverlayRoot({
  direction,
  className,
  children,
}: {
  direction?: "ltr" | "rtl";
  className?: string;
  children: ReactNode;
}) {
  const { locale, direction: localeDirection } = useLocale();
  // State, not a ref: overlays must re-render once the container exists. Until then they use the body.
  const [container, setContainer] = useState<HTMLDivElement | null>(null);
  return (
    <OverlayContainerContext.Provider value={container ?? undefined}>
      <OverlayClassContext.Provider value={className}>{children}</OverlayClassContext.Provider>
      <div
        ref={setContainer}
        className={cx("msh-overlay-root", className)}
        lang={locale}
        dir={direction ?? localeDirection}
      />
    </OverlayContainerContext.Provider>
  );
}
