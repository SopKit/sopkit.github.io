/**
 * SopKit Text Utilities
 * Zero-dependency text helpers: case conversions, truncation,
 * word counting, reading time, and HTML stripping/entity decoding.
 * Link: https://sopkit.space/packages/text/
 */
/** Options accepted by {@link truncate}. */
interface TruncateOptions {
    /** Suffix appended when truncation happens. Defaults to "…". */
    ellipsis?: string;
    /** Cut on a word boundary instead of mid-word. Defaults to false. */
    wordBoundary?: boolean;
}
/** Result returned by {@link readingTime}. */
interface ReadingTimeResult {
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
declare function splitWords(text: string): string[];
/** "hello world" -> "helloWorld" */
declare function camelCase(text: string): string;
/** "hello world" -> "HelloWorld" */
declare function pascalCase(text: string): string;
/** "hello world" -> "hello_world" */
declare function snakeCase(text: string): string;
/** "hello world" -> "hello-world" */
declare function kebabCase(text: string): string;
/** "hello world" -> "HELLO_WORLD" */
declare function constantCase(text: string): string;
/** "hello WORLD" -> "Hello World" */
declare function titleCase(text: string): string;
/** "HELLO WORLD. BYE NOW" -> "Hello world. Bye now" */
declare function sentenceCase(text: string): string;
/**
 * Truncates text to at most `maxLength` characters (including the
 * ellipsis). Text that already fits is returned unchanged.
 *
 * @example truncate("Hello brave new world", 11); // "Hello brav…"
 * @example truncate("Hello brave new world", 12, { wordBoundary: true }); // "Hello…"
 */
declare function truncate(text: string, maxLength: number, options?: TruncateOptions): string;
/** Counts whitespace-separated words. Empty/blank text counts as 0. */
declare function wordCount(text: string): number;
/**
 * Estimates reading time at `wordsPerMinute` (default 200).
 *
 * @example readingTime(longArticle).text; // "4 min read"
 */
declare function readingTime(text: string, wordsPerMinute?: number): ReadingTimeResult;
/**
 * Removes HTML tags, comments, and script/style contents, then
 * decodes entities and collapses whitespace.
 *
 * @example stripHtml("<p>Hello <b>world</b> &amp; friends</p>"); // "Hello world & friends"
 */
declare function stripHtml(html: string): string;
/**
 * Decodes HTML entities: the common named set plus decimal (&#8377;)
 * and hexadecimal (&#x20B9;) numeric references. Unknown entities are
 * left untouched.
 */
declare function decodeEntities(text: string): string;
/** Escapes the five HTML-special characters (& < > " '). */
declare function encodeEntities(text: string): string;

export { type ReadingTimeResult, type TruncateOptions, camelCase, constantCase, decodeEntities, encodeEntities, kebabCase, pascalCase, readingTime, sentenceCase, snakeCase, splitWords, stripHtml, titleCase, truncate, wordCount };
