/**
 * SopKit CSV Utilities
 * Zero-dependency CSV parser and stringifier with RFC 4180 quoting,
 * custom delimiters, and header-row support.
 * Link: https://sopkit.space/packages/csv/
 */
/** Options accepted by {@link parse} and {@link parseObjects}. */
interface CsvParseOptions {
    /** Field delimiter. Defaults to ",". Use "\t" for TSV. */
    delimiter?: string;
    /** Drop completely empty trailing rows. Defaults to true. */
    skipEmptyLines?: boolean;
}
/** Options accepted by {@link stringify}. */
interface CsvStringifyOptions {
    /** Field delimiter. Defaults to ",". */
    delimiter?: string;
    /** Line terminator. Defaults to "\r\n" (RFC 4180). */
    newline?: string;
    /**
     * Column order / header row when stringifying objects.
     * Defaults to the keys of the first object.
     */
    headers?: string[];
}
/** A cell value that {@link stringify} can serialise. */
type CsvCell = string | number | boolean | null | undefined;
/**
 * Parses CSV text into rows of string fields.
 * Handles quoted fields, escaped quotes (""), embedded newlines inside
 * quotes, and CRLF / LF / CR line endings. A leading BOM is stripped.
 *
 * @example
 * parse('name,age\n"Ada, A.",36'); // [["name","age"],["Ada, A.","36"]]
 */
declare function parse(text: string, options?: CsvParseOptions): string[][];
/**
 * Parses CSV text with a header row into an array of objects keyed by
 * the header names. Missing trailing cells become empty strings; extra
 * cells beyond the header count are ignored.
 *
 * @example
 * parseObjects("name,age\nAda,36"); // [{ name: "Ada", age: "36" }]
 */
declare function parseObjects(text: string, options?: CsvParseOptions): Record<string, string>[];
/**
 * Escapes a single field value for CSV output, quoting it only when it
 * contains the delimiter, a quote, or a line break.
 */
declare function escapeField(value: CsvCell, delimiter?: string): string;
/**
 * Serialises rows (arrays of cells, or objects) into CSV text.
 * For objects, pass `headers` to control column order; otherwise the
 * keys of the first object are used and a header row is emitted.
 *
 * @example
 * stringify([["a","b"],[1,2]]); // "a,b\r\n1,2"
 * stringify([{ name: "Ada" }]); // "name\r\nAda"
 */
declare function stringify(rows: CsvCell[][] | Record<string, CsvCell>[], options?: CsvStringifyOptions): string;
/**
 * Guesses the delimiter of CSV text by counting candidate delimiters
 * (comma, semicolon, tab, pipe) in the first line, ignoring quoted text.
 * Returns "," when no candidate is found.
 */
declare function detectDelimiter(text: string): string;

export { type CsvCell, type CsvParseOptions, type CsvStringifyOptions, detectDelimiter, escapeField, parse, parseObjects, stringify };
