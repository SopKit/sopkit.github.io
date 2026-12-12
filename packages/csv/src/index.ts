/**
 * SopKit CSV Utilities
 * Zero-dependency CSV parser and stringifier with RFC 4180 quoting,
 * custom delimiters, and header-row support.
 * Link: https://sopkit.space/packages/csv/
 */

/** Options accepted by {@link parse} and {@link parseObjects}. */
export interface CsvParseOptions {
  /** Field delimiter. Defaults to ",". Use "\t" for TSV. */
  delimiter?: string;
  /** Drop completely empty trailing rows. Defaults to true. */
  skipEmptyLines?: boolean;
}

/** Options accepted by {@link stringify}. */
export interface CsvStringifyOptions {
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
export type CsvCell = string | number | boolean | null | undefined;

/**
 * Parses CSV text into rows of string fields.
 * Handles quoted fields, escaped quotes (""), embedded newlines inside
 * quotes, and CRLF / LF / CR line endings. A leading BOM is stripped.
 *
 * @example
 * parse('name,age\n"Ada, A.",36'); // [["name","age"],["Ada, A.","36"]]
 */
export function parse(text: string, options: CsvParseOptions = {}): string[][] {
  if (typeof text !== "string") {
    throw new TypeError("Input must be a string");
  }
  const delimiter = options.delimiter ?? ",";
  if (delimiter.length !== 1) {
    throw new RangeError("Delimiter must be a single character");
  }
  const skipEmptyLines = options.skipEmptyLines ?? true;
  const input = text.charCodeAt(0) === 0xfeff ? text.slice(1) : text;

  const rows: string[][] = [];
  let row: string[] = [];
  let field = "";
  let inQuotes = false;
  let fieldStarted = false;

  const endField = (): void => {
    row.push(field);
    field = "";
    fieldStarted = false;
  };
  const endRow = (): void => {
    endField();
    rows.push(row);
    row = [];
  };

  for (let i = 0; i < input.length; i++) {
    const ch = input[i];
    if (inQuotes) {
      if (ch === '"') {
        if (input[i + 1] === '"') {
          field += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        field += ch;
      }
      continue;
    }
    if (ch === '"' && !fieldStarted) {
      inQuotes = true;
      fieldStarted = true;
    } else if (ch === delimiter) {
      endField();
    } else if (ch === "\r" || ch === "\n") {
      if (ch === "\r" && input[i + 1] === "\n") i++;
      endRow();
    } else {
      field += ch;
      fieldStarted = true;
    }
  }
  if (inQuotes) {
    throw new SyntaxError("Unterminated quoted field in CSV input");
  }
  // Flush the final row unless the input ended exactly on a line break.
  if (fieldStarted || field.length > 0 || row.length > 0) {
    endRow();
  }

  if (!skipEmptyLines) return rows;
  return rows.filter((r) => !(r.length === 1 && r[0] === ""));
}

/**
 * Parses CSV text with a header row into an array of objects keyed by
 * the header names. Missing trailing cells become empty strings; extra
 * cells beyond the header count are ignored.
 *
 * @example
 * parseObjects("name,age\nAda,36"); // [{ name: "Ada", age: "36" }]
 */
export function parseObjects(
  text: string,
  options: CsvParseOptions = {},
): Record<string, string>[] {
  const rows = parse(text, options);
  if (rows.length === 0) return [];
  const headers = rows[0];
  return rows.slice(1).map((cells) => {
    const obj: Record<string, string> = {};
    headers.forEach((header, idx) => {
      obj[header] = cells[idx] ?? "";
    });
    return obj;
  });
}

/**
 * Escapes a single field value for CSV output, quoting it only when it
 * contains the delimiter, a quote, or a line break.
 */
export function escapeField(value: CsvCell, delimiter = ","): string {
  if (value === null || value === undefined) return "";
  const str = String(value);
  if (
    str.includes(delimiter) ||
    str.includes('"') ||
    str.includes("\n") ||
    str.includes("\r")
  ) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

/**
 * Serialises rows (arrays of cells, or objects) into CSV text.
 * For objects, pass `headers` to control column order; otherwise the
 * keys of the first object are used and a header row is emitted.
 *
 * @example
 * stringify([["a","b"],[1,2]]); // "a,b\r\n1,2"
 * stringify([{ name: "Ada" }]); // "name\r\nAda"
 */
export function stringify(
  rows: CsvCell[][] | Record<string, CsvCell>[],
  options: CsvStringifyOptions = {},
): string {
  const delimiter = options.delimiter ?? ",";
  const newline = options.newline ?? "\r\n";
  if (rows.length === 0) {
    return options.headers
      ? options.headers.map((h) => escapeField(h, delimiter)).join(delimiter)
      : "";
  }

  const first = rows[0];
  if (Array.isArray(first)) {
    const lines = (rows as CsvCell[][]).map((cells) =>
      cells.map((c) => escapeField(c, delimiter)).join(delimiter),
    );
    if (options.headers) {
      lines.unshift(
        options.headers.map((h) => escapeField(h, delimiter)).join(delimiter),
      );
    }
    return lines.join(newline);
  }

  const objects = rows as Record<string, CsvCell>[];
  const headers = options.headers ?? Object.keys(objects[0]);
  const lines = [headers.map((h) => escapeField(h, delimiter)).join(delimiter)];
  for (const obj of objects) {
    lines.push(headers.map((h) => escapeField(obj[h], delimiter)).join(delimiter));
  }
  return lines.join(newline);
}

/**
 * Guesses the delimiter of CSV text by counting candidate delimiters
 * (comma, semicolon, tab, pipe) in the first line, ignoring quoted text.
 * Returns "," when no candidate is found.
 */
export function detectDelimiter(text: string): string {
  const firstLine = text.split(/\r\n|\r|\n/, 1)[0] ?? "";
  const candidates = [",", ";", "\t", "|"];
  let best = ",";
  let bestCount = 0;
  for (const candidate of candidates) {
    let count = 0;
    let inQuotes = false;
    for (const ch of firstLine) {
      if (ch === '"') inQuotes = !inQuotes;
      else if (ch === candidate && !inQuotes) count++;
    }
    if (count > bestCount) {
      bestCount = count;
      best = candidate;
    }
  }
  return best;
}
