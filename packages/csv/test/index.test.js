import test from "node:test";
import assert from "node:assert/strict";
import { parse, parseObjects, stringify, escapeField, detectDelimiter } from "../dist/index.js";

test("csv parse - basic rows, CRLF, trailing newline", () => {
  assert.deepEqual(parse("a,b,c\r\n1,2,3\r\n"), [["a", "b", "c"], ["1", "2", "3"]]);
  assert.deepEqual(parse("a,b\n1,2"), [["a", "b"], ["1", "2"]]);
  assert.deepEqual(parse(""), []);
});

test("csv parse - quoted fields, escaped quotes, embedded newline", () => {
  assert.deepEqual(parse('name,note\n"Ada, A.","said ""hi""\ntwice"'), [
    ["name", "note"],
    ["Ada, A.", 'said "hi"\ntwice'],
  ]);
});

test("csv parse - custom delimiter, BOM, empty lines", () => {
  assert.deepEqual(parse("﻿a;b\n\n1;2\n", { delimiter: ";" }), [["a", "b"], ["1", "2"]]);
  assert.deepEqual(parse("a\n\n1", { skipEmptyLines: false }), [["a"], [""], ["1"]]);
  assert.throws(() => parse('"unterminated'), SyntaxError);
});

test("csv parseObjects - header mapping and short rows", () => {
  assert.deepEqual(parseObjects("name,age\nAda,36\nBo"), [
    { name: "Ada", age: "36" },
    { name: "Bo", age: "" },
  ]);
  assert.deepEqual(parseObjects(""), []);
});

test("csv stringify - arrays, objects, quoting round-trip", () => {
  assert.equal(stringify([["a", "b"], [1, null]]), "a,b\r\n1,");
  assert.equal(stringify([{ name: "Ada, A.", age: 36 }]), 'name,age\r\n"Ada, A.",36');
  assert.equal(stringify([{ b: 2, a: 1 }], { headers: ["a", "b"] }), "a,b\r\n1,2");
  const rows = [["x,y", 'q"q', "line\nbreak"]];
  assert.deepEqual(parse(stringify(rows)), rows);
});

test("csv escapeField and detectDelimiter", () => {
  assert.equal(escapeField("plain"), "plain");
  assert.equal(escapeField("a,b"), '"a,b"');
  assert.equal(escapeField(undefined), "");
  assert.equal(detectDelimiter("a;b;c\n1;2;3"), ";");
  assert.equal(detectDelimiter("a\tb\tc"), "\t");
  assert.equal(detectDelimiter("single"), ",");
});
