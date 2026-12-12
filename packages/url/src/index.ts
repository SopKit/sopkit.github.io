/**
 * SopKit URL Utilities
 * Zero-dependency URL and query-string helpers: parse/build query
 * strings, read and rewrite parameters, and normalise URLs for
 * comparison and canonicalisation.
 * Link: https://sopkit.space/packages/url/
 */

/** A query value accepted by {@link buildQuery}. */
export type QueryValue = string | number | boolean | null | undefined;

/** Parsed query string: repeated keys collect into arrays. */
export type QueryParams = Record<string, string | string[]>;

/** Options accepted by {@link normalizeUrl}. */
export interface NormalizeOptions {
  /** Sort query parameters alphabetically. Defaults to true. */
  sortQuery?: boolean;
  /** Drop the fragment (#...). Defaults to false. */
  stripHash?: boolean;
  /** Drop common tracking parameters (utm_*, gclid, fbclid...). Defaults to false. */
  stripTracking?: boolean;
  /** Remove a trailing slash from non-root paths. Defaults to true. */
  stripTrailingSlash?: boolean;
}

const TRACKING_PARAMS = new Set([
  "gclid", "fbclid", "msclkid", "mc_cid", "mc_eid", "igshid", "_ga",
]);

/**
 * Parses a query string (with or without the leading "?") or a full
 * URL into an object. Repeated keys become arrays. "+" decodes to a
 * space, matching application/x-www-form-urlencoded.
 *
 * @example parseQuery("?a=1&b=2&b=3"); // { a: "1", b: ["2", "3"] }
 */
export function parseQuery(input: string): QueryParams {
  if (typeof input !== "string") throw new TypeError("Input must be a string");
  let query = input;
  const hashIndex = query.indexOf("#");
  if (hashIndex !== -1) query = query.slice(0, hashIndex);
  const questionIndex = query.indexOf("?");
  if (questionIndex !== -1) query = query.slice(questionIndex + 1);
  else if (/^[a-z][a-z0-9+.-]*:\/\//i.test(query)) query = "";

  const params: QueryParams = {};
  if (query === "") return params;
  for (const pair of query.split("&")) {
    if (pair === "") continue;
    const eq = pair.indexOf("=");
    const rawKey = eq === -1 ? pair : pair.slice(0, eq);
    const rawValue = eq === -1 ? "" : pair.slice(eq + 1);
    const key = decodeComponent(rawKey);
    const value = decodeComponent(rawValue);
    const existing = params[key];
    if (existing === undefined) params[key] = value;
    else if (Array.isArray(existing)) existing.push(value);
    else params[key] = [existing, value];
  }
  return params;
}

function decodeComponent(value: string): string {
  try {
    return decodeURIComponent(value.replace(/\+/g, " "));
  } catch {
    return value;
  }
}

/**
 * Encodes one query key or value. Spaces become %20 (not +) so the
 * result is safe in paths, fragments, and slug-like contexts too.
 */
export function encodeQueryComponent(value: string): string {
  return encodeURIComponent(value).replace(
    /[!'()*]/g,
    (ch) => `%${ch.charCodeAt(0).toString(16).toUpperCase()}`,
  );
}

/**
 * Builds a query string (no leading "?") from an object. Arrays emit
 * repeated keys; null/undefined values are skipped; booleans and
 * numbers are stringified.
 *
 * @example buildQuery({ q: "hello world", page: 2, tag: ["a", "b"] });
 * // "q=hello%20world&page=2&tag=a&tag=b"
 */
export function buildQuery(
  params: Record<string, QueryValue | QueryValue[]>,
): string {
  const parts: string[] = [];
  for (const [key, value] of Object.entries(params)) {
    if (value === null || value === undefined) continue;
    const values = Array.isArray(value) ? value : [value];
    for (const item of values) {
      if (item === null || item === undefined) continue;
      parts.push(`${encodeQueryComponent(key)}=${encodeQueryComponent(String(item))}`);
    }
  }
  return parts.join("&");
}

/** Reads one query parameter from a URL or query string, or null. */
export function getQueryParam(input: string, key: string): string | null {
  const value = parseQuery(input)[key];
  if (value === undefined) return null;
  return Array.isArray(value) ? value[0] : value;
}

/**
 * Returns `url` with one query parameter set (or removed when `value`
 * is null), preserving the path and fragment. Works on relative URLs.
 *
 * @example setQueryParam("/search?q=a#top", "page", 2); // "/search?q=a&page=2#top"
 */
export function setQueryParam(
  url: string,
  key: string,
  value: QueryValue | QueryValue[],
): string {
  const hashIndex = url.indexOf("#");
  const hash = hashIndex === -1 ? "" : url.slice(hashIndex);
  const withoutHash = hashIndex === -1 ? url : url.slice(0, hashIndex);
  const questionIndex = withoutHash.indexOf("?");
  const base = questionIndex === -1 ? withoutHash : withoutHash.slice(0, questionIndex);
  const params = parseQuery(withoutHash);
  if (value === null || value === undefined) delete params[key];
  else params[key] = Array.isArray(value)
    ? value.filter((v) => v !== null && v !== undefined).map(String)
    : String(value);
  const query = buildQuery(params);
  return query ? `${base}?${query}${hash}` : `${base}${hash}`;
}

/** Returns `url` with one query parameter removed. */
export function removeQueryParam(url: string, key: string): string {
  return setQueryParam(url, key, null);
}

/** True when `input` parses as an absolute URL (optionally restricted to protocols). */
export function isValidUrl(input: string, protocols?: string[]): boolean {
  try {
    const url = new URL(input);
    return protocols ? protocols.includes(url.protocol) : true;
  } catch {
    return false;
  }
}

/**
 * Normalises an absolute URL for comparison/canonicalisation:
 * lowercases scheme and host, drops default ports, resolves dot
 * segments, optionally sorts the query, strips tracking parameters,
 * the fragment, and a trailing slash. Throws on invalid input.
 */
export function normalizeUrl(input: string, options: NormalizeOptions = {}): string {
  const url = new URL(input);
  url.protocol = url.protocol.toLowerCase();
  url.hostname = url.hostname.toLowerCase();
  if (
    (url.protocol === "http:" && url.port === "80") ||
    (url.protocol === "https:" && url.port === "443")
  ) {
    url.port = "";
  }
  if ((options.stripTrailingSlash ?? true) && url.pathname.length > 1) {
    url.pathname = url.pathname.replace(/\/+$/, "");
  }
  if (options.stripHash) url.hash = "";

  const params = parseQuery(url.search);
  if (options.stripTracking) {
    for (const key of Object.keys(params)) {
      if (key.startsWith("utm_") || TRACKING_PARAMS.has(key)) delete params[key];
    }
  }
  const entries = Object.entries(params);
  if (options.sortQuery ?? true) {
    entries.sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0));
  }
  const query = buildQuery(Object.fromEntries(entries));
  url.search = query ? `?${query}` : "";
  return url.toString();
}

/**
 * Joins URL path segments with single slashes, preserving a scheme
 * and host in the first segment.
 *
 * @example joinUrl("https://sopkit.space/", "/packages/", "csv");
 * // "https://sopkit.space/packages/csv"
 */
export function joinUrl(base: string, ...parts: string[]): string {
  const segments = [base, ...parts].filter((part) => part !== "");
  if (segments.length === 0) return "";
  let result = segments[0].replace(/\/+$/, "");
  for (const part of segments.slice(1)) {
    result += `/${part.replace(/^\/+|\/+$/g, "")}`;
  }
  return result;
}
