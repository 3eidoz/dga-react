import "@mashrabiya-ui/styles/index.css";
import "@fontsource/ibm-plex-sans-arabic/400.css";
import "@fontsource/ibm-plex-sans-arabic/500.css";
import "@fontsource/ibm-plex-sans-arabic/600.css";
import type { Preview } from "@storybook/react-vite";
import { useEffect } from "react";
import { I18nProvider } from "react-aria-components";

function Frame({ locale, children }: { locale: string; children: React.ReactNode }) {
  const arabic = locale.startsWith("ar");
  useEffect(() => {
    document.documentElement.lang = locale;
    document.documentElement.dir = arabic ? "rtl" : "ltr";
  }, [locale, arabic]);
  return (
    <I18nProvider locale={locale}>
      <div style={{ maxInlineSize: "40rem", display: "grid", gap: "1rem" }}>{children}</div>
    </I18nProvider>
  );
}

const preview: Preview = {
  tags: ["autodocs"],
  globalTypes: {
    locale: {
      description: "Language and direction",
      toolbar: {
        title: "Language",
        icon: "globe",
        items: [
          { value: "ar-SA", title: "العربية (RTL)" },
          { value: "en", title: "English (LTR)" },
        ],
        dynamicTitle: true,
      },
    },
  },
  initialGlobals: { locale: "ar-SA" },
  parameters: { a11y: { test: "error" } },
  decorators: [
    (Story, context) => {
      const locale = String(context.globals.locale);
      return (
        <Frame locale={locale}>
          <Story />
        </Frame>
      );
    },
  ],
};
export default preview;
