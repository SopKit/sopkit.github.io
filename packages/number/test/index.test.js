import test from "node:test";
import assert from "node:assert/strict";
import {
  formatIndian, formatInternational, formatCompact, formatCompactIndian,
  formatBytes, ordinal, clamp, roundTo,
} from "../dist/index.js";

test("number Indian grouping (lakh/crore)", () => {
  assert.equal(formatIndian(100), "100");
  assert.equal(formatIndian(1000), "1,000");
  assert.equal(formatIndian(100000), "1,00,000");
  assert.equal(formatIndian(12345678.5), "1,23,45,678.5");
  assert.equal(formatIndian(-1234567, 2), "-12,34,567.00");
});

test("number international grouping", () => {
  assert.equal(formatInternational(12345678.5), "12,345,678.5");
  assert.equal(formatInternational(1000), "1,000");
  assert.equal(formatInternational(42), "42");
});

test("number compact notation", () => {
  assert.equal(formatCompact(999), "999");
  assert.equal(formatCompact(1200), "1.2K");
  assert.equal(formatCompact(3400000), "3.4M");
  assert.equal(formatCompact(-5600000000), "-5.6B");
  assert.equal(formatCompactIndian(340000), "3.4L");
  assert.equal(formatCompactIndian(56000000), "5.6Cr");
  assert.equal(formatCompactIndian(1200), "1.2K");
});

test("number byte formatting", () => {
  assert.equal(formatBytes(512), "512 B");
  assert.equal(formatBytes(1536), "1.5 KiB");
  assert.equal(formatBytes(1048576), "1 MiB");
  assert.equal(formatBytes(1500, { binary: false }), "1.5 KB");
  assert.throws(() => formatBytes(-1), RangeError);
});

test("number ordinal, clamp, roundTo", () => {
  assert.equal(ordinal(1), "1st");
  assert.equal(ordinal(2), "2nd");
  assert.equal(ordinal(3), "3rd");
  assert.equal(ordinal(11), "11th");
  assert.equal(ordinal(21), "21st");
  assert.equal(ordinal(113), "113th");
  assert.equal(clamp(15, 0, 10), 10);
  assert.equal(clamp(-5, 0, 10), 0);
  assert.equal(roundTo(1.005, 2), 1.01);
  assert.equal(roundTo(2.5), 3);
});
