import test from "node:test";
import assert from "node:assert/strict";
import {
  parseQuery, buildQuery, encodeQueryComponent, getQueryParam,
  setQueryParam, removeQueryParam, isValidUrl, normalizeUrl, joinUrl,
} from "../dist/index.js";

test("url parseQuery - repeats, plus, full URLs, bare flags", () => {
  assert.deepEqual(parseQuery("?a=1&b=2&b=3"), { a: "1", b: ["2", "3"] });
  assert.deepEqual(parseQuery("q=hello+world&flag"), { q: "hello world", flag: "" });
  assert.deepEqual(parseQuery("https://sopkit.space/search?q=csv#top"), { q: "csv" });
  assert.deepEqual(parseQuery("https://sopkit.space/search"), {});
});

test("url buildQuery - arrays, skipping nulls, %20 spaces", () => {
  assert.equal(
    buildQuery({ q: "hello world", page: 2, tag: ["a", "b"], skip: null, on: true }),
    "q=hello%20world&page=2&tag=a&tag=b&on=true",
  );
  assert.equal(encodeQueryComponent("a+b&c"), "a%2Bb%26c");
  assert.deepEqual(parseQuery(buildQuery({ q: "a b", n: 3 })), { q: "a b", n: "3" });
});

test("url get/set/remove query params preserve path and hash", () => {
  assert.equal(getQueryParam("/search?q=csv&page=2", "page"), "2");
  assert.equal(getQueryParam("/search?q=csv", "page"), null);
  assert.equal(setQueryParam("/search?q=a#top", "page", 2), "/search?q=a&page=2#top");
  assert.equal(setQueryParam("/search?q=a", "q", "b c"), "/search?q=b%20c");
  assert.equal(removeQueryParam("/search?q=a&page=2", "page"), "/search?q=a");
  assert.equal(removeQueryParam("/search?page=2", "page"), "/search");
});

test("url isValidUrl and normalizeUrl", () => {
  assert.equal(isValidUrl("https://sopkit.space/packages"), true);
  assert.equal(isValidUrl("not a url"), false);
  assert.equal(isValidUrl("ftp://example.com", ["https:"]), false);
  assert.equal(
    normalizeUrl("HTTPS://SopKit.Space:443/packages/?b=2&a=1"),
    "https://sopkit.space/packages?a=1&b=2",
  );
  assert.equal(
    normalizeUrl("https://sopkit.space/?utm_source=x&q=csv#frag", {
      stripTracking: true,
      stripHash: true,
    }),
    "https://sopkit.space/?q=csv",
  );
});

test("url joinUrl collapses slashes", () => {
  assert.equal(joinUrl("https://sopkit.space/", "/packages/", "csv"), "https://sopkit.space/packages/csv");
  assert.equal(joinUrl("/api/", "/v1/", "tools"), "/api/v1/tools");
});
