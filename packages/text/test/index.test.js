import test from "node:test";
import assert from "node:assert/strict";
import {
  splitWords, camelCase, pascalCase, snakeCase, kebabCase, constantCase,
  titleCase, sentenceCase, truncate, wordCount, readingTime,
  stripHtml, decodeEntities, encodeEntities,
} from "../dist/index.js";

test("text splitWords handles humps, acronyms, separators", () => {
  assert.deepEqual(splitWords("parseXMLFile_v2-now"), ["parse", "XML", "File", "v2", "now"]);
  assert.deepEqual(splitWords("  hello   world "), ["hello", "world"]);
});

test("text case conversions", () => {
  assert.equal(camelCase("hello brave world"), "helloBraveWorld");
  assert.equal(pascalCase("hello brave world"), "HelloBraveWorld");
  assert.equal(snakeCase("helloBraveWorld"), "hello_brave_world");
  assert.equal(kebabCase("hello_brave_world"), "hello-brave-world");
  assert.equal(constantCase("hello brave world"), "HELLO_BRAVE_WORLD");
  assert.equal(titleCase("hello WORLD"), "Hello World");
  assert.equal(sentenceCase("HELLO WORLD. BYE NOW"), "Hello world. Bye now");
});

test("text truncate with and without word boundary", () => {
  assert.equal(truncate("short", 10), "short");
  assert.equal(truncate("Hello brave new world", 11), "Hello brav…");
  assert.equal(truncate("Hello brave new world", 12, { wordBoundary: true }), "Hello…");
  assert.equal(truncate("Hello world", 8, { ellipsis: "..." }), "Hello...");
});

test("text word count and reading time", () => {
  assert.equal(wordCount("  one two\nthree "), 3);
  assert.equal(wordCount("   "), 0);
  const rt = readingTime(Array(600).fill("word").join(" "));
  assert.equal(rt.words, 600);
  assert.equal(rt.text, "3 min read");
  assert.equal(readingTime("hello").text, "1 min read");
});

test("text stripHtml and entities", () => {
  assert.equal(stripHtml("<p>Hello <b>world</b> &amp; friends</p>"), "Hello world & friends");
  assert.equal(stripHtml("<script>alert(1)</script>Safe<style>.x{}</style> text"), "Safe text");
  assert.equal(decodeEntities("&#8377;100 &lt; &#x20B9;200 &unknown;"), "₹100 < ₹200 &unknown;");
  assert.equal(encodeEntities('<a href="x">&</a>'), "&lt;a href=&quot;x&quot;&gt;&amp;&lt;/a&gt;");
});
