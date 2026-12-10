import {
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";
import { t } from "../content";
import {
  assetUrl,
  buildIndex,
  buildSiblings,
  emptyFilters,
  fill,
  filterAssets,
  formatBytes,
  formatNumber,
  loadManifest,
  packagePath,
  siblingKey,
  usageSnippet,
  type Asset,
  type Filters,
  type Manifest,
  type Tri,
} from "./asset-model";
import { AssetGlyph, FontPreview } from "./asset-preview";
import { copyText } from "./clipboard";
import "./assets.css";

const PAGE_SIZE = 96;
const sizes = [16, 20, 24, 32, 48, 64];
const presets = { black: "#161616", white: "#ffffff", green: "#1b8354" } as const;
type ColorMode = "auto" | keyof typeof presets | "custom";
type Content = ReturnType<typeof t>["assets"];

type Load = { state: "loading" } | { state: "error" } | { state: "ready"; manifest: Manifest };

const probes = new Map<string, Promise<boolean>>();

/** True when the file answers with something other than an HTML fallback page. */
function probe(path: string): Promise<boolean> {
  let result = probes.get(path);
  if (!result) {
    result = fetch(assetUrl(path), { method: "HEAD" })
      .then((response) => response.ok && !(response.headers.get("content-type") ?? "").includes("text/html"))
      .catch(() => false);
    probes.set(path, result);
  }
  return result;
}

/**
 * Whether the file of an asset is on disk. Available assets are always committed, so the manifest is trusted.
 * Restricted files only exist on the owner's machine, so they are probed. `null` while the probe runs.
 */
function useInstalled(asset: Asset | null): boolean | null {
  const path = asset?.path;
  const restricted = asset?.status === "restricted" && path !== undefined && path !== null;
  const [result, setResult] = useState<{ path: string; ok: boolean } | null>(null);
  useEffect(() => {
    if (!path || !restricted) return;
    let live = true;
    void probe(path).then((ok) => {
      if (live) setResult({ path, ok });
    });
    return () => {
      live = false;
    };
  }, [path, restricted]);
  if (!asset) return null;
  if (asset.path === null) return false;
  if (!restricted) return true;
  return result !== null && result.path === path ? result.ok : null;
}

const triOptions: Tri[] = ["all", "yes", "no"];

function SelectField({
  label,
  value,
  onChange,
  children,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  children: ReactNode;
}) {
  const id = useId();
  return (
    <div className="asb-field">
      <label htmlFor={id}>{label}</label>
      <select id={id} value={value} onChange={(event) => onChange(event.target.value)}>
        {children}
      </select>
    </div>
  );
}

function Choice({
  name,
  value,
  checked,
  onChange,
  children,
}: {
  name: string;
  value: string;
  checked: boolean;
  onChange: () => void;
  children: ReactNode;
}) {
  return (
    <label className="asb-choice">
      <input type="radio" name={name} value={value} checked={checked} onChange={onChange} />
      {children}
    </label>
  );
}

export function AssetBrowser({ locale }: { locale: string }) {
  const c = t(locale).assets;
  const [load, setLoad] = useState<Load>({ state: "loading" });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let live = true;
    loadManifest().then(
      (manifest) => live && setLoad({ state: "ready", manifest }),
      () => live && setLoad({ state: "error" }),
    );
    return () => {
      live = false;
    };
  }, [attempt]);

  if (load.state === "loading") {
    return (
      <div className="asb-state" role="status">
        {c.loading}
      </div>
    );
  }
  if (load.state === "error") {
    return (
      <div className="asb-state">
        <p role="alert">{c.loadError}</p>
        <button
          type="button"
          className="asb-btn"
          onClick={() => {
            setLoad({ state: "loading" });
            setAttempt((n) => n + 1);
          }}
        >
          {c.retry}
        </button>
      </div>
    );
  }
  return <Browser manifest={load.manifest} locale={locale} c={c} />;
}

function Browser({ manifest, locale, c }: { manifest: Manifest; locale: string; c: Content }) {
  const numberLocale = locale === "en" ? "en" : "ar-SA-u-nu-latn";
  const num = (value: number) => formatNumber(value, numberLocale);
  const index = useMemo(() => buildIndex(manifest.assets), [manifest]);
  const siblings = useMemo(() => buildSiblings(manifest.assets), [manifest]);
  const byId = useMemo(() => new Map(manifest.assets.map((asset) => [asset.id, asset])), [manifest]);
  const firstRestricted = useMemo(
    () => manifest.assets.find((a) => a.status === "restricted") ?? null,
    [manifest],
  );
  const restrictedSample = useInstalled(firstRestricted);

  const options = useMemo(() => {
    const types = [...new Set(manifest.assets.map((a) => a.type))];
    const variants = [...new Set(manifest.assets.map((a) => a.variant))];
    const categories = new Map<string, { name: string; count: number }>();
    for (const a of manifest.assets) {
      const entry = categories.get(a.categorySlug) ?? { name: a.category, count: 0 };
      entry.count += 1;
      categories.set(a.categorySlug, entry);
    }
    const sorted = [...categories].sort((x, y) => x[1].name.localeCompare(y[1].name, "en"));
    return { types, variants, categories: sorted };
  }, [manifest]);

  const [filters, setFilters] = useState<Filters>(emptyFilters);
  const [page, setPage] = useState(0);
  const [size, setSize] = useState(32);
  const [bg, setBg] = useState<"light" | "dark">("light");
  const [colorMode, setColorMode] = useState<ColorMode>("auto");
  const [custom, setCustom] = useState("#b42318");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [status, setStatus] = useState("");
  const gridRef = useRef<HTMLUListElement>(null);
  const detailHeadingRef = useRef<HTMLHeadingElement>(null);
  const focusDetail = useRef(false);

  const results = useMemo(() => filterAssets(index, filters), [index, filters]);
  const pageCount = Math.max(1, Math.ceil(results.length / PAGE_SIZE));
  const safePage = Math.min(page, pageCount - 1);
  const visible = results.slice(safePage * PAGE_SIZE, (safePage + 1) * PAGE_SIZE);
  const selected = selectedId ? (byId.get(selectedId) ?? null) : null;

  const update = (patch: Partial<Filters>) => {
    setFilters((current) => ({ ...current, ...patch }));
    setPage(0);
  };
  const filtersActive = JSON.stringify(filters) !== JSON.stringify(emptyFilters);

  useEffect(() => {
    if (focusDetail.current && selected) {
      detailHeadingRef.current?.focus();
      focusDetail.current = false;
    }
  }, [selected]);

  const ink = colorMode === "auto" ? undefined : colorMode === "custom" ? custom : presets[colorMode];
  const rootStyle: CSSProperties & Record<`--${string}`, string> = {};
  if (ink) rootStyle["--asb-pick"] = ink;

  const tileInstalled = (asset: Asset) =>
    asset.path !== null && (asset.status === "available" || restrictedSample === true);

  const select = (asset: Asset, fromKeyboard: boolean) => {
    setSelectedId(asset.id);
    setStatus("");
    focusDetail.current = fromKeyboard;
  };

  const closeDetail = () => {
    const id = selectedId;
    setSelectedId(null);
    setStatus("");
    if (id) {
      requestAnimationFrame(() => {
        gridRef.current?.querySelector<HTMLElement>(`[data-asset-id="${CSS.escape(id)}"]`)?.focus();
      });
    }
  };

  const goToPage = (next: number) => {
    if (next < 0 || next >= pageCount) return;
    setPage(next);
    gridRef.current?.scrollIntoView({ block: "nearest" });
  };

  const type = (value: string) => c.types[value as keyof typeof c.types] ?? value;
  const variantName = (value: string) => c.variants[value as keyof typeof c.variants] ?? value;
  const triLabel = (value: Tri) => (value === "all" ? c.all : value === "yes" ? c.yes : c.no);

  return (
    <div className="asb" style={rootStyle}>
      <header>
        <h2>{c.title}</h2>
        <p className="asb-muted">{c.intro}</p>
      </header>

      <div role="search">
        <div className="asb-field">
          <label htmlFor="asb-search">{c.searchLabel}</label>
          <small id="asb-search-help">{c.searchDescription}</small>
          <input
            id="asb-search"
            type="search"
            value={filters.query}
            placeholder={c.searchPlaceholder}
            aria-describedby="asb-search-help"
            autoComplete="off"
            onChange={(event) => update({ query: event.target.value })}
          />
        </div>
      </div>

      <fieldset>
        <legend>{c.filters}</legend>
        <div className="asb-fields">
          <SelectField label={c.type} value={filters.type} onChange={(v) => update({ type: v })}>
            <option value="all">{c.all}</option>
            {options.types.map((value) => (
              <option key={value} value={value}>
                {type(value)}
              </option>
            ))}
          </SelectField>
          <SelectField label={c.category} value={filters.category} onChange={(v) => update({ category: v })}>
            <option value="all">{c.all}</option>
            {options.categories.map(([slug, entry]) => (
              <option key={slug} value={slug}>
                {`${entry.name} (${num(entry.count)})`}
              </option>
            ))}
          </SelectField>
          <SelectField label={c.variant} value={filters.variant} onChange={(v) => update({ variant: v })}>
            <option value="all">{c.all}</option>
            {options.variants.map((value) => (
              <option key={value} value={value}>
                {variantName(value)}
              </option>
            ))}
          </SelectField>
          <SelectField label={c.status} value={filters.status} onChange={(v) => update({ status: v })}>
            <option value="all">{c.all}</option>
            <option value="available">{c.statuses.available}</option>
            <option value="restricted">{c.statuses.restricted}</option>
            <option value="unavailable">{c.statuses.unavailable}</option>
          </SelectField>
          <SelectField
            label={c.monochrome}
            value={filters.monochrome}
            onChange={(v) => update({ monochrome: v as Tri })}
          >
            {triOptions.map((value) => (
              <option key={value} value={value}>
                {triLabel(value)}
              </option>
            ))}
          </SelectField>
          <SelectField
            label={c.directional}
            value={filters.directional}
            onChange={(v) => update({ directional: v as Tri })}
          >
            {triOptions.map((value) => (
              <option key={value} value={value}>
                {triLabel(value)}
              </option>
            ))}
          </SelectField>
        </div>
        <div>
          <button
            type="button"
            className="asb-btn"
            disabled={!filtersActive}
            onClick={() => {
              setFilters(emptyFilters);
              setPage(0);
            }}
          >
            {c.reset}
          </button>
        </div>
      </fieldset>

      <fieldset>
        <legend>{c.display}</legend>
        <div className="asb-fields">
          <SelectField label={c.size} value={String(size)} onChange={(v) => setSize(Number(v))}>
            {sizes.map((value) => (
              <option key={value} value={value}>
                {fill(c.sizeUnit, { n: num(value) })}
              </option>
            ))}
          </SelectField>
        </div>
        <fieldset>
          <legend>{c.background}</legend>
          <div className="asb-choices">
            <Choice name="asb-bg" value="light" checked={bg === "light"} onChange={() => setBg("light")}>
              {c.light}
            </Choice>
            <Choice name="asb-bg" value="dark" checked={bg === "dark"} onChange={() => setBg("dark")}>
              {c.dark}
            </Choice>
          </div>
        </fieldset>
        <fieldset>
          <legend>{c.color}</legend>
          <div className="asb-choices">
            <Choice
              name="asb-color"
              value="auto"
              checked={colorMode === "auto"}
              onChange={() => setColorMode("auto")}
            >
              {c.colorAuto}
            </Choice>
            {(["black", "white", "green"] as const).map((key) => (
              <Choice
                key={key}
                name="asb-color"
                value={key}
                checked={colorMode === key}
                onChange={() => setColorMode(key)}
              >
                <span
                  className="asb-chip"
                  style={{ "--asb-chip": presets[key] } as CSSProperties}
                  aria-hidden="true"
                />
                {key === "black" ? c.colorBlack : key === "white" ? c.colorWhite : c.colorGreen}
              </Choice>
            ))}
            <Choice
              name="asb-color"
              value="custom"
              checked={colorMode === "custom"}
              onChange={() => setColorMode("custom")}
            >
              {c.colorCustom}
            </Choice>
            <input
              type="color"
              value={custom}
              aria-label={c.colorCustom}
              onChange={(event) => {
                setCustom(event.target.value);
                setColorMode("custom");
              }}
            />
          </div>
        </fieldset>
      </fieldset>

      <p className="asb-status" role="status" data-testid="asb-count">
        {fill(c.resultCount, { n: num(results.length), total: num(manifest.assets.length) })}
      </p>

      <div className="asb-layout">
        <section className="asb-results" aria-label={c.gridLabel}>
          {visible.length === 0 ? (
            <p>{c.noResults}</p>
          ) : (
            <ul className="asb-grid" ref={gridRef} aria-label={c.gridLabel}>
              {visible.map((asset) => {
                const installed = tileInstalled(asset);
                return (
                  <li key={asset.id}>
                    <button
                      type="button"
                      className="asb-tile"
                      data-asset-id={asset.id}
                      data-status={asset.status}
                      aria-pressed={asset.id === selectedId}
                      onClick={(event) => select(asset, event.detail === 0)}
                    >
                      <span
                        className="asb-swatch"
                        data-bg={bg}
                        style={{ "--asb-size": `${size}px` } as CSSProperties}
                      >
                        <AssetGlyph asset={asset} size={size} installed={installed} />
                      </span>
                      <span className="asb-tile-name">{asset.name}</span>
                      <span className="asb-tile-meta">
                        <span>{variantName(asset.variant)}</span>
                        {asset.status === "restricted" ? (
                          <span className="asb-badge">
                            {restrictedSample === false ? c.notInstalledBadge : c.restrictedBadge}
                          </span>
                        ) : null}
                        {asset.status === "unavailable" ? (
                          <span className="asb-badge">{c.statuses.unavailable}</span>
                        ) : null}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
          {results.length > 0 ? (
            <nav className="asb-pager" aria-label={c.pagerLabel}>
              <button
                type="button"
                className="asb-btn"
                aria-disabled={safePage === 0}
                onClick={() => goToPage(safePage - 1)}
              >
                {c.previous}
              </button>
              <button
                type="button"
                className="asb-btn"
                aria-disabled={safePage >= pageCount - 1}
                onClick={() => goToPage(safePage + 1)}
              >
                {c.next}
              </button>
              <span className="asb-muted" data-testid="asb-range">
                {fill(c.showing, {
                  from: num(safePage * PAGE_SIZE + 1),
                  to: num(safePage * PAGE_SIZE + visible.length),
                  total: num(results.length),
                })}
              </span>
            </nav>
          ) : null}
        </section>

        <aside className="asb-detail" aria-labelledby="asb-detail-title">
          <DetailPanel
            key={selected?.id ?? "none"}
            asset={selected}
            siblings={selected ? (siblings.get(siblingKey(selected)) ?? []) : []}
            c={c}
            bg={bg}
            size={size}
            num={num}
            numberLocale={numberLocale}
            headingRef={detailHeadingRef}
            onClose={closeDetail}
            onSelect={(asset) => select(asset, false)}
            onStatus={setStatus}
            variantName={variantName}
            typeName={type}
          />
          <p className="asb-status" role="status" data-testid="asb-copy-status">
            {status}
          </p>
        </aside>
      </div>
    </div>
  );
}

function DetailPanel({
  asset,
  siblings,
  c,
  bg,
  size,
  num,
  numberLocale,
  headingRef,
  onClose,
  onSelect,
  onStatus,
  variantName,
  typeName,
}: {
  asset: Asset | null;
  siblings: Asset[];
  c: Content;
  bg: "light" | "dark";
  size: number;
  num: (value: number) => string;
  numberLocale: string;
  headingRef: React.RefObject<HTMLHeadingElement | null>;
  onClose: () => void;
  onSelect: (asset: Asset) => void;
  onStatus: (message: string) => void;
  variantName: (value: string) => string;
  typeName: (value: string) => string;
}) {
  const installed = useInstalled(asset);
  const report = useCallback(
    async (what: string, produce: () => Promise<string> | string) => {
      let message = c.copyFailed;
      try {
        if (await copyText(await produce())) message = fill(c.copied, { what });
      } catch {
        // Keep the failure message: the file could not be read or the clipboard refused.
      }
      onStatus(message);
    },
    [c.copied, c.copyFailed, onStatus],
  );

  if (!asset) {
    return (
      <>
        <h3 id="asb-detail-title" ref={headingRef} tabIndex={-1}>
          {c.detailTitle}
        </h3>
        <p className="asb-muted">{c.detailEmpty}</p>
      </>
    );
  }

  const url = asset.path === null ? "" : assetUrl(asset.path);
  const canUse = installed === true;
  const fileName = asset.path?.split("/").pop() ?? asset.name;
  const usage = usageSnippet(asset);
  const previewSize = asset.type === "icon" ? size : Math.max(size, 160);
  const facts: [string, ReactNode][] = [
    [c.fields.name, <code key="n">{asset.name}</code>],
    [c.fields.figmaName, asset.figmaName],
    [c.fields.category, asset.category],
    [c.fields.type, typeName(asset.type)],
    [c.fields.variant, variantName(asset.variant)],
    [
      c.fields.path,
      <code key="p" dir="ltr">
        {packagePath(asset) ?? "-"}
      </code>,
    ],
    [c.fields.format, asset.format.toUpperCase()],
    [c.fields.size, `${num(asset.width)} x ${num(asset.height)}`],
    [c.fields.bytes, formatBytes(asset.bytes, numberLocale)],
    [
      c.fields.hash,
      <code key="h" dir="ltr">
        {asset.hash}
      </code>,
    ],
    [c.fields.license, asset.license],
    [c.fields.restrictions, asset.restrictions],
    [c.fields.source, `${asset.source.file}, ${asset.source.page}`],
    [
      c.fields.traits,
      [
        asset.monochrome ? c.traitMonochrome : c.traitMulticolor,
        ...(asset.directional ? [c.traitDirectional] : []),
      ].join(". "),
    ],
    [c.fields.keywords, [...asset.keywords.en, ...asset.keywords.ar].join(", ") || "-"],
  ];

  return (
    <>
      <div className="asb-detail-head">
        <h3 id="asb-detail-title" ref={headingRef} tabIndex={-1}>
          {asset.name}
        </h3>
        <button type="button" className="asb-btn" onClick={onClose}>
          {c.close}
        </button>
      </div>
      <p>
        <span className="asb-badge" data-tone={asset.status === "available" ? "ok" : undefined}>
          {c.statuses[asset.status]}
        </span>
      </p>

      {asset.status === "restricted" && installed === false ? (
        <p className="asb-warning">{c.notInstalled}</p>
      ) : null}
      {asset.status === "unavailable" ? <p className="asb-warning">{c.notDistributed}</p> : null}
      {asset.status === "restricted" && installed === null ? <p className="asb-muted">{c.checking}</p> : null}

      {asset.type === "font" ? (
        canUse ? (
          <FontPreview
            asset={asset}
            text={{
              label: c.fontSample,
              arabicButton: c.fontSampleAr,
              englishButton: c.fontSampleEn,
              arabic: c.fontSampleArText,
              english: c.fontSampleEnText,
              failed: c.fontFailed,
            }}
          />
        ) : null
      ) : (
        <div
          className="asb-swatch"
          data-bg={bg}
          style={{ "--asb-size": `${previewSize}px` } as CSSProperties}
        >
          <AssetGlyph asset={asset} size={previewSize} installed={canUse} />
        </div>
      )}

      {siblings.length > 1 ? (
        <div role="group" aria-label={c.switchVariant} className="asb-actions">
          {siblings.map((sibling) => (
            <button
              key={sibling.id}
              type="button"
              className="asb-btn"
              aria-pressed={sibling.id === asset.id}
              onClick={() => onSelect(sibling)}
            >
              {variantName(sibling.variant)}
            </button>
          ))}
        </div>
      ) : null}

      <div role="group" aria-label={c.actions} className="asb-actions">
        <button
          type="button"
          className="asb-btn"
          disabled={!canUse && asset.status !== "unavailable"}
          onClick={() => void report(c.copiedName, () => asset.name)}
        >
          {c.copyName}
        </button>
        <button
          type="button"
          className="asb-btn"
          disabled={!canUse}
          onClick={() => void report(c.copiedPath, () => packagePath(asset) ?? "")}
        >
          {c.copyPath}
        </button>
        <button
          type="button"
          className="asb-btn"
          disabled={!canUse}
          onClick={() => void report(c.copiedUsage, () => usage ?? "")}
        >
          {c.copyUsage}
        </button>
        {asset.format === "svg" ? (
          <button
            type="button"
            className="asb-btn"
            disabled={!canUse}
            onClick={() =>
              void report(c.copiedSvg, async () => {
                const response = await fetch(url);
                if (!response.ok) throw new Error(String(response.status));
                return response.text();
              })
            }
          >
            {c.copySvg}
          </button>
        ) : null}
        {canUse ? (
          <a className="asb-btn" href={url} download={fileName}>
            {c.download}
          </a>
        ) : (
          <button type="button" className="asb-btn" disabled>
            {c.download}
          </button>
        )}
      </div>

      <dl className="asb-facts">
        {facts.map(([label, value]) => (
          <div key={label} style={{ display: "contents" }}>
            <dt>{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
      {usage ? (
        <div>
          <h3 style={{ fontSize: "var(--msh-font-size-sm)" }}>{c.fields.usage}</h3>
          <pre className="asb-usage" tabIndex={0} aria-label={c.fields.usage}>
            {usage}
          </pre>
        </div>
      ) : null}
    </>
  );
}
