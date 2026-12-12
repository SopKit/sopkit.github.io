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
  clamp: () => clamp,
  formatBytes: () => formatBytes,
  formatCompact: () => formatCompact,
  formatCompactIndian: () => formatCompactIndian,
  formatIndian: () => formatIndian,
  formatInternational: () => formatInternational,
  ordinal: () => ordinal,
  roundTo: () => roundTo
});
module.exports = __toCommonJS(index_exports);
function splitNumber(value, decimals) {
  if (!Number.isFinite(value)) {
    throw new RangeError(`Cannot format non-finite number: ${value}`);
  }
  const sign = value < 0 ? "-" : "";
  const abs = Math.abs(value);
  const fixed = decimals !== void 0 ? abs.toFixed(decimals) : String(abs);
  const [intPart, fracPart = ""] = fixed.split(".");
  return [sign, intPart, fracPart];
}
function joinParts(sign, groupedInt, fracPart) {
  return fracPart ? `${sign}${groupedInt}.${fracPart}` : `${sign}${groupedInt}`;
}
function formatIndian(value, decimals) {
  const [sign, intPart, fracPart] = splitNumber(value, decimals);
  if (intPart.length <= 3) return joinParts(sign, intPart, fracPart);
  const lastThree = intPart.slice(-3);
  let rest = intPart.slice(0, -3);
  const groups = [];
  while (rest.length > 2) {
    groups.unshift(rest.slice(-2));
    rest = rest.slice(0, -2);
  }
  if (rest) groups.unshift(rest);
  return joinParts(sign, [...groups, lastThree].join(","), fracPart);
}
function formatInternational(value, decimals) {
  const [sign, intPart, fracPart] = splitNumber(value, decimals);
  const grouped = intPart.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  return joinParts(sign, grouped, fracPart);
}
function compact(value, units, decimals) {
  if (!Number.isFinite(value)) {
    throw new RangeError(`Cannot format non-finite number: ${value}`);
  }
  const sign = value < 0 ? "-" : "";
  const abs = Math.abs(value);
  for (const [threshold, suffix] of units) {
    if (abs >= threshold) {
      const scaled = abs / threshold;
      const text = scaled.toFixed(decimals).replace(/\.0+$|(\.\d*?)0+$/, "$1");
      return `${sign}${text}${suffix}`;
    }
  }
  return `${sign}${abs}`;
}
function formatCompact(value, decimals = 1) {
  return compact(
    value,
    [
      [1e12, "T"],
      [1e9, "B"],
      [1e6, "M"],
      [1e3, "K"]
    ],
    decimals
  );
}
function formatCompactIndian(value, decimals = 1) {
  return compact(
    value,
    [
      [1e7, "Cr"],
      [1e5, "L"],
      [1e3, "K"]
    ],
    decimals
  );
}
function formatBytes(bytes, options = {}) {
  if (!Number.isFinite(bytes) || bytes < 0) {
    throw new RangeError(`Bytes must be a non-negative finite number: ${bytes}`);
  }
  const binary = options.binary ?? true;
  const base = binary ? 1024 : 1e3;
  const units = binary ? ["B", "KiB", "MiB", "GiB", "TiB", "PiB"] : ["B", "KB", "MB", "GB", "TB", "PB"];
  let value = bytes;
  let unitIndex = 0;
  while (value >= base && unitIndex < units.length - 1) {
    value /= base;
    unitIndex++;
  }
  const decimals = options.decimals ?? 2;
  const text = unitIndex === 0 ? String(bytes) : value.toFixed(decimals).replace(/\.0+$|(\.\d*?)0+$/, "$1");
  return `${text} ${units[unitIndex]}`;
}
function ordinal(value) {
  if (!Number.isFinite(value)) {
    throw new RangeError(`Cannot format non-finite number: ${value}`);
  }
  const n = Math.trunc(value);
  const abs = Math.abs(n);
  const mod100 = abs % 100;
  let suffix = "th";
  if (mod100 < 11 || mod100 > 13) {
    if (abs % 10 === 1) suffix = "st";
    else if (abs % 10 === 2) suffix = "nd";
    else if (abs % 10 === 3) suffix = "rd";
  }
  return `${n}${suffix}`;
}
function clamp(value, min, max) {
  if (min > max) throw new RangeError("min must not exceed max");
  return Math.min(max, Math.max(min, value));
}
function roundTo(value, decimals = 0) {
  if (!Number.isFinite(value)) {
    throw new RangeError(`Cannot round non-finite number: ${value}`);
  }
  const factor = 10 ** decimals;
  return Math.round((value + Number.EPSILON * Math.sign(value)) * factor) / factor;
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  clamp,
  formatBytes,
  formatCompact,
  formatCompactIndian,
  formatIndian,
  formatInternational,
  ordinal,
  roundTo
});
//# sourceMappingURL=index.cjs.map