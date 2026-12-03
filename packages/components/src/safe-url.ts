const ALLOWED_SCHEMES = new Set(["http", "https", "mailto", "tel"]);

/**
 * Returns the URL if it is safe to place in an `href`, otherwise `undefined`.
 * Allows relative references and the http, https, mailto and tel schemes. Protocol-relative
 * references are rejected because they look local but leave the origin.
 *
 * This is not an open-redirect check: any http(s) host is allowed.
 */
export function safeUrl(url: string): string | undefined {
  // Normalise the way the browser's URL parser does before inspecting the scheme.
  const value = url
    .replace(/[\t\n\r]/g, "")
    // eslint-disable-next-line no-control-regex
    .replace(/^[\u0000- ]+|[\u0000- ]+$/g, "");
  if (/^[\\/]{2}/.test(value)) return undefined;
  const scheme = /^([a-z][a-z0-9+.-]*):/i.exec(value)?.[1];
  if (scheme !== undefined && !ALLOWED_SCHEMES.has(scheme.toLowerCase())) return undefined;
  return value;
}
