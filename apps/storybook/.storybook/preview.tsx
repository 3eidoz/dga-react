import "@mashrabiya-ui/styles/index.css";
import "@fontsource/ibm-plex-sans-arabic/400.css";
import "@fontsource/ibm-plex-sans-arabic/500.css";
import "@fontsource/ibm-plex-sans-arabic/600.css";
// Card titles use --msh-font-weight-bold; without this file the browser fakes the bold.
import "@fontsource/ibm-plex-sans-arabic/700.css";
import type { Preview } from "@storybook/react-vite";
import { useEffect } from "react";
import { MashrabiyaProvider } from "@mashrabiya-ui/components";

function Frame({ locale, wide, children }: { locale: string; wide: boolean; children: React.ReactNode }) {
  const arabic = locale.startsWith("ar");
  useEffect(() => {
    document.documentElement.lang = locale;
    document.documentElement.dir = arabic ? "rtl" : "ltr";
  }, [locale, arabic]);
  return (
    <MashrabiyaProvider locale={locale}>
      {/* Foundations pages set `wide`: their swatch and token grids need more than a component column. */}
      <div style={{ maxInlineSize: wide ? "72rem" : "40rem", display: "grid", gap: "1rem" }}>{children}</div>
    </MashrabiyaProvider>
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
  parameters: {
    a11y: { test: "error" },
    options: {
      storySort: {
        order: [
          "Foundations",
          ["Overview", "Color system", "Typography", "Spacing and radius", "Elevation", "Icons"],
          "Components",
        ],
      },
    },
  },
  decorators: [
    (Story, context) => {
      const locale = String(context.globals.locale);
      return (
        <Frame locale={locale} wide={context.parameters.wide === true}>
          <Story />
        </Frame>
      );
    },
  ],
};
export default preview;
