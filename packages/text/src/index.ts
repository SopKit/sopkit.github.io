/**
 * SopKit Text Utilities
 * Zero-dependency text helpers: case conversions, truncation,
 * word counting, reading time, and HTML stripping/entity decoding.
 * Link: https://sopkit.space/packages/text/
 */

/** Options accepted by {@link truncate}. */
export interface TruncateOptions {
  /** Suffix appended when truncation happens. Defaults to "…". */
  ellipsis?: string;
  /** Cut on a word boundary instead of mid-word. Defaults to false. */
  wordBoundary?: boolean;
}

/** Result returned by {@link readingTime}. */
export interface ReadingTimeResult {
  /** Number of words in the text. */
  words: number;
  /** Estimated reading time in minutes (fractional, minimum ~0). */
  minutes: number;
  /** Human label such as "3 min read" (minimum "1 min read"). */
  text: string;
}

/**
 * Splits text into words, handling camelCase humps, acronyms,
 * underscores, hyphens, and punctuation.
 *
 * @example splitWords("parseXMLFile_v2-now"); // ["parse","XML","File","v2","now"]
 */
export function splitWords(text: string): string[] {
  if (typeof text !== "string") throw new TypeError("Input must be a string");
  return text
    .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
    .replace(/([A-Z]+)([A-Z][a-z])/g, "$1 $2")
    .split(/[^A-Za-z0-9]+/)
    .filter((word) => word.length > 0);
}

function capitalize(word: string): string {
  return word.charAt(0).toUpperCase() + word.slice(1).toLowerCase();
}

/** "hello world" -> "helloWorld" */
export function camelCase(text: string): string {
  const words = splitWords(text);
  return words
    .map((word, i) => (i === 0 ? word.toLowerCase() : capitalize(word)))
    .join("");
}

/** "hello world" -> "HelloWorld" */
export function pascalCase(text: string): string {
  return splitWords(text).map(capitalize).join("");
}

/** "hello world" -> "hello_world" */
export function snakeCase(text: string): string {
  return splitWords(text)
    .map((word) => word.toLowerCase())
    .join("_");
}

/** "hello world" -> "hello-world" */
export function kebabCase(text: string): string {
  return splitWords(text)
    .map((word) => word.toLowerCase())
    .join("-");
}

/** "hello world" -> "HELLO_WORLD" */
export function constantCase(text: string): string {
  return splitWords(text)
    .map((word) => word.toUpperCase())
    .join("_");
}

/** "hello WORLD" -> "Hello World" */
export function titleCase(text: string): string {
  return splitWords(text).map(capitalize).join(" ");
}

/** "HELLO WORLD. BYE NOW" -> "Hello world. Bye now" */
export function sentenceCase(text: string): string {
  if (typeof text !== "string") throw new TypeError("Input must be a string");
  const lower = text.trim().toLowerCase();
  return lower.replace(/(^\s*[a-z])|([.!?]\s+[a-z])/g, (match) =>
    match.toUpperCase(),
  );
}

/**
 * Truncates text to at most `maxLength` characters (including the
 * ellipsis). Text that already fits is returned unchanged.
 *
 * @example truncate("Hello brave new world", 11); // "Hello brav…"
 * @example truncate("Hello brave new world", 12, { wordBoundary: true }); // "Hello…"
 */
export function truncate(
  text: string,
  maxLength: number,
  options: TruncateOptions = {},
): string {
  if (typeof text !== "string") throw new TypeError("Input must be a string");
  if (maxLength < 0) throw new RangeError("maxLength must not be negative");
  if (text.length <= maxLength) return text;
  const ellipsis = options.ellipsis ?? "…";
  if (maxLength <= ellipsis.length) return ellipsis.slice(0, maxLength);
  let cut = text.slice(0, maxLength - ellipsis.length);
  if (options.wordBoundary) {
    const lastSpace = cut.lastIndexOf(" ");
    if (lastSpace > 0) cut = cut.slice(0, lastSpace);
  }
  return cut.trimEnd() + ellipsis;
}

/** Counts whitespace-separated words. Empty/blank text counts as 0. */
export function wordCount(text: string): number {
  if (typeof text !== "string") throw new TypeError("Input must be a string");
  const trimmed = text.trim();
  if (trimmed === "") return 0;
  return trimmed.split(/\s+/).length;
}

/**
 * Estimates reading time at `wordsPerMinute` (default 200).
 *
 * @example readingTime(longArticle).text; // "4 min read"
 */
export function readingTime(text: string, wordsPerMinute = 200): ReadingTimeResult {
  if (wordsPerMinute <= 0) throw new RangeError("wordsPerMinute must be positive");
  const words = wordCount(text);
  const minutes = words / wordsPerMinute;
  const label = Math.max(1, Math.ceil(minutes));
  return { words, minutes, text: `${label} min read` };
}

/**
 * Removes HTML tags, comments, and script/style contents, then
 * decodes entities and collapses whitespace.
 *
 * @example stripHtml("<p>Hello <b>world</b> &amp; friends</p>"); // "Hello world & friends"
 */
export function stripHtml(html: string): string {
  if (typeof html !== "string") throw new TypeError("Input must be a string");
  const withoutBlocks = html
    .replace(/<!--[\s\S]*?-->/g, " ")
    .replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1\s*>/gi, " ");
  const withoutTags = withoutBlocks.replace(/<[^>]*>/g, " ");
  return decodeEntities(withoutTags).replace(/\s+/g, " ").trim();
}

const NAMED_ENTITIES: Record<string, string> = {
  amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " ",
  copy: "©", reg: "®", trade: "™", hellip: "…", mdash: "—",
  ndash: "–", lsquo: "‘", rsquo: "’", ldquo: "“", rdquo: "”",
  laquo: "«", raquo: "»", deg: "°", plusmn: "±", times: "×",
  divide: "÷", frac12: "½", rupee: "₹", euro: "€", pound: "£",
  yen: "¥", cent: "¢", middot: "·", bull: "•", dagger: "†",
};

/**
 * Decodes HTML entities: the common named set plus decimal (&#8377;)
 * and hexadecimal (&#x20B9;) numeric references. Unknown entities are
 * left untouched.
 */
export function decodeEntities(text: string): string {
  if (typeof text !== "string") throw new TypeError("Input must be a string");
  return text.replace(/&(#x?[0-9a-fA-F]+|[a-zA-Z][a-zA-Z0-9]*);/g, (match, body: string) => {
    if (body.startsWith("#x") || body.startsWith("#X")) {
      const code = parseInt(body.slice(2), 16);
      return Number.isNaN(code) ? match : String.fromCodePoint(code);
    }
    if (body.startsWith("#")) {
      const code = parseInt(body.slice(1), 10);
      return Number.isNaN(code) ? match : String.fromCodePoint(code);
    }
    return NAMED_ENTITIES[body] ?? match;
  });
}

/** Escapes the five HTML-special characters (& < > " '). */
export function encodeEntities(text: string): string {
  if (typeof text !== "string") throw new TypeError("Input must be a string");
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}
