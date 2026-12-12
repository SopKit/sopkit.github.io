/**
 * SopKit URL Utilities
 * Zero-dependency URL and query-string helpers: parse/build query
 * strings, read and rewrite parameters, and normalise URLs for
 * comparison and canonicalisation.
 * Link: https://sopkit.space/packages/url/
 */
/** A query value accepted by {@link buildQuery}. */
type QueryValue = string | number | boolean | null | undefined;
/** Parsed query string: repeated keys collect into arrays. */
type QueryParams = Record<string, string | string[]>;
/** Options accepted by {@link normalizeUrl}. */
interface NormalizeOptions {
    /** Sort query parameters alphabetically. Defaults to true. */
    sortQuery?: boolean;
    /** Drop the fragment (#...). Defaults to false. */
    stripHash?: boolean;
    /** Drop common tracking parameters (utm_*, gclid, fbclid...). Defaults to false. */
    stripTracking?: boolean;
    /** Remove a trailing slash from non-root paths. Defaults to true. */
    stripTrailingSlash?: boolean;
}
/**
 * Parses a query string (with or without the leading "?") or a full
 * URL into an object. Repeated keys become arrays. "+" decodes to a
 * space, matching application/x-www-form-urlencoded.
 *
 * @example parseQuery("?a=1&b=2&b=3"); // { a: "1", b: ["2", "3"] }
 */
declare function parseQuery(input: string): QueryParams;
/**
 * Encodes one query key or value. Spaces become %20 (not +) so the
 * result is safe in paths, fragments, and slug-like contexts too.
 */
declare function encodeQueryComponent(value: string): string;
/**
 * Builds a query string (no leading "?") from an object. Arrays emit
 * repeated keys; null/undefined values are skipped; booleans and
 * numbers are stringified.
 *
 * @example buildQuery({ q: "hello world", page: 2, tag: ["a", "b"] });
 * // "q=hello%20world&page=2&tag=a&tag=b"
 */
declare function buildQuery(params: Record<string, QueryValue | QueryValue[]>): string;
/** Reads one query parameter from a URL or query string, or null. */
declare function getQueryParam(input: string, key: string): string | null;
/**
 * Returns `url` with one query parameter set (or removed when `value`
 * is null), preserving the path and fragment. Works on relative URLs.
 *
 * @example setQueryParam("/search?q=a#top", "page", 2); // "/search?q=a&page=2#top"
 */
declare function setQueryParam(url: string, key: string, value: QueryValue | QueryValue[]): string;
/** Returns `url` with one query parameter removed. */
declare function removeQueryParam(url: string, key: string): string;
/** True when `input` parses as an absolute URL (optionally restricted to protocols). */
declare function isValidUrl(input: string, protocols?: string[]): boolean;
/**
 * Normalises an absolute URL for comparison/canonicalisation:
 * lowercases scheme and host, drops default ports, resolves dot
 * segments, optionally sorts the query, strips tracking parameters,
 * the fragment, and a trailing slash. Throws on invalid input.
 */
declare function normalizeUrl(input: string, options?: NormalizeOptions): string;
/**
 * Joins URL path segments with single slashes, preserving a scheme
 * and host in the first segment.
 *
 * @example joinUrl("https://sopkit.space/", "/packages/", "csv");
 * // "https://sopkit.space/packages/csv"
 */
declare function joinUrl(base: string, ...parts: string[]): string;

export { type NormalizeOptions, type QueryParams, type QueryValue, buildQuery, encodeQueryComponent, getQueryParam, isValidUrl, joinUrl, normalizeUrl, parseQuery, removeQueryParam, setQueryParam };
