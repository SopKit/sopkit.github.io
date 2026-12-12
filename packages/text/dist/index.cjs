"use strict";
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// src/index.ts
var index_exports = {};
__export(index_exports, {
  camelCase: () => camelCase,
  constantCase: () => constantCase,
  decodeEntities: () => decodeEntities,
  encodeEntities: () => encodeEntities,
  kebabCase: () => kebabCase,
  pascalCase: () => pascalCase,
  readingTime: () => readingTime,
  sentenceCase: () => sentenceCase,
  snakeCase: () => snakeCase,
  splitWords: () => splitWords,
  stripHtml: () => stripHtml,
  titleCase: () => titleCase,
  truncate: () => truncate,
  wordCount: () => wordCount
});
module.exports = __toCommonJS(index_exports);
function splitWords(text) {
  if (typeof text !== "string") throw new TypeError("Input must be a string");
  return text.replace(/([a-z0-9])([A-Z])/g, "$1 $2").replace(/([A-Z]+)([A-Z][a-z])/g, "$1 $2").split(/[^A-Za-z0-9]+/).filter((word) => word.length > 0);
}
function capitalize(word) {
  return word.charAt(0).toUpperCase() + word.slice(1).toLowerCase();
}
function camelCase(text) {
  const words = splitWords(text);
  return words.map((word, i) => i === 0 ? word.toLowerCase() : capitalize(word)).join("");
}
function pascalCase(text) {
  return splitWords(text).map(capitalize).join("");
}
function snakeCase(text) {
  return splitWords(text).map((word) => word.toLowerCase()).join("_");
}
function kebabCase(text) {
  return splitWords(text).map((word) => word.toLowerCase()).join("-");
}
function constantCase(text) {
  return splitWords(text).map((word) => word.toUpperCase()).join("_");
}
function titleCase(text) {
  return splitWords(text).map(capitalize).join(" ");
}
function sentenceCase(text) {
  if (typeof text !== "string") throw new TypeError("Input must be a string");
  const lower = text.trim().toLowerCase();
  return lower.replace(
    /(^\s*[a-z])|([.!?]\s+[a-z])/g,
    (match) => match.toUpperCase()
  );
}
function truncate(text, maxLength, options = {}) {
  if (typeof text !== "string") throw new TypeError("Input must be a string");
  if (maxLength < 0) throw new RangeError("maxLength must not be negative");
  if (text.length <= maxLength) return text;
  const ellipsis = options.ellipsis ?? "\u2026";
  if (maxLength <= ellipsis.length) return ellipsis.slice(0, maxLength);
  let cut = text.slice(0, maxLength - ellipsis.length);
  if (options.wordBoundary) {
    const lastSpace = cut.lastIndexOf(" ");
    if (lastSpace > 0) cut = cut.slice(0, lastSpace);
  }
  return cut.trimEnd() + ellipsis;
}
function wordCount(text) {
  if (typeof text !== "string") throw new TypeError("Input must be a string");
  const trimmed = text.trim();
  if (trimmed === "") return 0;
  return trimmed.split(/\s+/).length;
}
function readingTime(text, wordsPerMinute = 200) {
  if (wordsPerMinute <= 0) throw new RangeError("wordsPerMinute must be positive");
  const words = wordCount(text);
  const minutes = words / wordsPerMinute;
  const label = Math.max(1, Math.ceil(minutes));
  return { words, minutes, text: `${label} min read` };
}
function stripHtml(html) {
  if (typeof html !== "string") throw new TypeError("Input must be a string");
  const withoutBlocks = html.replace(/<!--[\s\S]*?-->/g, " ").replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1\s*>/gi, " ");
  const withoutTags = withoutBlocks.replace(/<[^>]*>/g, " ");
  return decodeEntities(withoutTags).replace(/\s+/g, " ").trim();
}
var NAMED_ENTITIES = {
  amp: "&",
  lt: "<",
  gt: ">",
  quot: '"',
  apos: "'",
  nbsp: " ",
  copy: "\xA9",
  reg: "\xAE",
  trade: "\u2122",
  hellip: "\u2026",
  mdash: "\u2014",
  ndash: "\u2013",
  lsquo: "\u2018",
  rsquo: "\u2019",
  ldquo: "\u201C",
  rdquo: "\u201D",
  laquo: "\xAB",
  raquo: "\xBB",
  deg: "\xB0",
  plusmn: "\xB1",
  times: "\xD7",
  divide: "\xF7",
  frac12: "\xBD",
  rupee: "\u20B9",
  euro: "\u20AC",
  pound: "\xA3",
  yen: "\xA5",
  cent: "\xA2",
  middot: "\xB7",
  bull: "\u2022",
  dagger: "\u2020"
};
function decodeEntities(text) {
  if (typeof text !== "string") throw new TypeError("Input must be a string");
  return text.replace(/&(#x?[0-9a-fA-F]+|[a-zA-Z][a-zA-Z0-9]*);/g, (match, body) => {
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
function encodeEntities(text) {
  if (typeof text !== "string") throw new TypeError("Input must be a string");
  return text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  camelCase,
  constantCase,
  decodeEntities,
  encodeEntities,
  kebabCase,
  pascalCase,
  readingTime,
  sentenceCase,
  snakeCase,
  splitWords,
  stripHtml,
  titleCase,
  truncate,
  wordCount
});
//# sourceMappingURL=index.cjs.map