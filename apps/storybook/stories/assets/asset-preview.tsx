import { useEffect, useId, useState, type CSSProperties } from "react";
import { assetUrl, type Asset } from "./asset-model";

type Vars = CSSProperties & Record<`--${string}`, string>;

const imageFormats = new Set(["svg", "png", "webp", "avif", "jpg", "jpeg", "gif"]);

export const fontFamilyFor = (asset: Asset) => `asb-${asset.slug.replace(/[^a-z0-9]+/gi, "-")}`;

/**
 * One asset drawn at one size. Monochrome SVGs become a CSS mask over a colored span, so the color is
 * `background-color` (which is how currentColor icons are recolored). Multicolor SVGs and rasters are a
 * plain image. Fonts show a short sample. `installed === false` draws an empty frame, never a broken image.
 */
export function AssetGlyph({ asset, size, installed }: { asset: Asset; size: number; installed: boolean }) {
  const style: Vars = { "--asb-size": `${size}px` };
  const maskStyle = (url: string): Vars => ({ ...style, "--asb-src": `url("${url}")` });
  if (asset.type === "font") {
    return (
      <span className="asb-fontglyph" aria-hidden="true">
        Aa أب
      </span>
    );
  }
  if (!installed || asset.path === null || !imageFormats.has(asset.format)) {
    return <span className="asb-missing" style={style} aria-hidden="true" />;
  }
  const url = assetUrl(asset.path);
  if (asset.monochrome && asset.format === "svg") {
    return (
      <span
        className="asb-glyph"
        style={maskStyle(url)}
        data-directional={asset.directional ? "" : undefined}
        aria-hidden="true"
      />
    );
  }
  return (
    <img
      className="asb-glyph"
      src={url}
      alt=""
      width={size}
      height={size}
      loading="lazy"
      style={style}
      data-directional={asset.directional ? "" : undefined}
    />
  );
}

export interface FontSampleText {
  label: string;
  arabicButton: string;
  englishButton: string;
  arabic: string;
  english: string;
  failed: string;
}

/** Editable sample for a font asset, drawn with an @font-face that points at the asset path. */
export function FontPreview({ asset, text }: { asset: Asset; text: FontSampleText }) {
  const family = fontFamilyFor(asset);
  const path = asset.path ?? "";
  const [language, setLanguage] = useState<"ar" | "en">("ar");
  const [value, setValue] = useState(text.arabic);
  const [failedPath, setFailedPath] = useState<string | null>(null);
  const failed = failedPath === path;
  const id = useId();
  const format = asset.format === "woff2" ? "woff2" : asset.format === "woff" ? "woff" : "truetype";

  useEffect(() => {
    if (!("fonts" in document)) return;
    let live = true;
    document.fonts
      .load(`1em "${family}"`, "Aa")
      .then((faces) => {
        if (live && faces.length === 0) setFailedPath(path);
      })
      .catch(() => {
        if (live) setFailedPath(path);
      });
    return () => {
      live = false;
    };
  }, [family, path]);

  const pick = (next: "ar" | "en") => {
    setLanguage(next);
    setValue(next === "ar" ? text.arabic : text.english);
  };

  return (
    <div className="asb-fontpreview">
      <style>{`@font-face{font-family:"${family}";src:url("${assetUrl(path)}") format("${format}");font-display:swap}`}</style>
      <div className="asb-choices">
        <button type="button" className="asb-btn" aria-pressed={language === "ar"} onClick={() => pick("ar")}>
          {text.arabicButton}
        </button>
        <button type="button" className="asb-btn" aria-pressed={language === "en"} onClick={() => pick("en")}>
          {text.englishButton}
        </button>
      </div>
      <div className="asb-field">
        <label htmlFor={id}>{text.label}</label>
        <textarea
          id={id}
          value={value}
          rows={3}
          lang={language === "ar" ? "ar" : "en"}
          dir={language === "ar" ? "rtl" : "ltr"}
          style={{ fontFamily: `"${family}", sans-serif`, fontSize: "2rem", lineHeight: 1.4 }}
          onChange={(event) => setValue(event.target.value)}
        />
      </div>
      {failed ? <p className="asb-warning">{text.failed}</p> : null}
    </div>
  );
}
