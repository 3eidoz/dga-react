"use client";

import { createContext, useContext, useMemo, useState, type ReactNode } from "react";
import {
  Button,
  useLocale,
  Text,
  UNSTABLE_Toast as AriaToast,
  UNSTABLE_ToastContent as ToastContent,
  UNSTABLE_ToastQueue as ToastQueue,
  UNSTABLE_ToastRegion as ToastRegion,
} from "react-aria-components";
import { cx } from "./cx.js";
import { useOverlayClassName } from "./provider.js";
import { closeGlyph, Glyph, ToneIcon, type ToneIconTone } from "./tone-icon.js";

// ADR 0014: every UNSTABLE_ React Aria toast export is imported in this file and nowhere else.

export type ToastTone = ToneIconTone;

export interface ToastContentValue {
  title: ReactNode;
  description?: ReactNode;
  /** `danger` is the Figma "Critical/Error" type. Default `neutral`. */
  tone?: ToastTone;
  /** Accessible name of the icon, for example "Error". */
  toneLabel?: string;
  /** Up to two buttons. A toast with actions stays until it is closed. */
  actions?: ReactNode;
}

export interface ToastOptions {
  /**
   * Milliseconds before the toast closes itself. Pauses while the pointer or focus is in the region. `null`
   * keeps it until closed. Default: 8000, or `null` when the toast has actions (ADR 0014).
   */
  timeout?: number | null;
  /** Called when the toast closes, however it closed. */
  onClose?: () => void;
}

export interface ToastApi {
  /** Shows a toast and returns its key. */
  add: (content: ToastContentValue, options?: ToastOptions) => string;
  close: (key: string) => void;
  clear: () => void;
}

const ToastContext = createContext<ToastApi | null>(null);

const DEFAULT_TIMEOUT = 8000;

/**
 * Returns the functions that show and close toasts. It must be called under a `ToastProvider`: there is no
 * module level queue (ADR 0007), so there is nothing to fall back to.
 */
export function useToast(): ToastApi {
  const api = useContext(ToastContext);
  if (!api) throw new Error("useToast must be used inside a ToastProvider.");
  return api;
}

export interface ToastProviderProps {
  /**
   * Names the region. Defaults to React Aria's localized "N notifications" label; set it to use your own words.
   * Supply it in the page language.
   */
  regionLabel?: string;
  /** Accessible name of each close button. Defaults to React Aria's localized "Close". */
  closeLabel?: string;
  /** Toasts on screen at once; the rest wait in the queue. Default 3. */
  maxVisible?: number;
  children: ReactNode;
}

/**
 * Mounts the toast region and owns the queue (ADR 0014). Put it inside `MashrabiyaProvider` so the strings follow
 * the locale. The queue belongs to this instance, so two providers never share toasts and the server renders an
 * empty region. Opt in by wrapping your app: pages that never use toasts do not load this code.
 */
export function ToastProvider({ regionLabel, closeLabel, maxVisible = 3, children }: ToastProviderProps) {
  // React Aria portals the region to the end of the body, outside the provider's overlay container. It sets `dir`
  // itself; the theme class and `lang` are put on the region so the toasts inside inherit them (ADR 0006).
  const overlayClassName = useOverlayClassName();
  const { locale } = useLocale();
  const [queue] = useState(() => new ToastQueue<ToastContentValue>({ maxVisibleToasts: maxVisible }));
  const api = useMemo<ToastApi>(
    () => ({
      add: (content, options = {}) => {
        const persistent = content.actions != null && content.actions !== false;
        const timeout =
          options.timeout === undefined
            ? persistent
              ? undefined
              : DEFAULT_TIMEOUT
            : (options.timeout ?? undefined);
        return queue.add(content, { timeout, onClose: options.onClose });
      },
      close: (key) => queue.close(key),
      clear: () => queue.clear(),
    }),
    [queue],
  );
  return (
    <ToastContext.Provider value={api}>
      {children}
      <ToastRegion
        queue={queue}
        className={cx("msh-toast-region", overlayClassName)}
        lang={locale}
        aria-label={regionLabel}
      >
        {({ toast }) => {
          const { title, description, tone = "neutral", toneLabel, actions } = toast.content;
          return (
            <AriaToast toast={toast} className={cx("msh-toast")} data-tone={tone}>
              <span className="msh-toast__icon">
                <ToneIcon tone={tone} />
                {toneLabel && <span className="msh-visually-hidden">{toneLabel}</span>}
              </span>
              <ToastContent className="msh-toast__content">
                <Text slot="title" className="msh-toast__title">
                  {title}
                </Text>
                {description != null && description !== false && (
                  <Text slot="description" className="msh-toast__description">
                    {description}
                  </Text>
                )}
              </ToastContent>
              <Button slot="close" className="msh-toast__close" aria-label={closeLabel}>
                <Glyph d={closeGlyph} />
              </Button>
              {actions != null && actions !== false && <div className="msh-toast__actions">{actions}</div>}
            </AriaToast>
          );
        }}
      </ToastRegion>
    </ToastContext.Provider>
  );
}
