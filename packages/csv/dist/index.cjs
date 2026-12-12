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
  detectDelimiter: () => detectDelimiter,
  escapeField: () => escapeField,
  parse: () => parse,
  parseObjects: () => parseObjects,
  stringify: () => stringify
});
module.exports = __toCommonJS(index_exports);
function parse(text, options = {}) {
  if (typeof text !== "string") {
    throw new TypeError("Input must be a string");
  }
  const delimiter = options.delimiter ?? ",";
  if (delimiter.length !== 1) {
    throw new RangeError("Delimiter must be a single character");
  }
  const skipEmptyLines = options.skipEmptyLines ?? true;
  const input = text.charCodeAt(0) === 65279 ? text.slice(1) : text;
  const rows = [];
  let row = [];
  let field = "";
  let inQuotes = false;
  let fieldStarted = false;
  const endField = () => {
    row.push(field);
    field = "";
    fieldStarted = false;
  };
  const endRow = () => {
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
  if (fieldStarted || field.length > 0 || row.length > 0) {
    endRow();
  }
  if (!skipEmptyLines) return rows;
  return rows.filter((r) => !(r.length === 1 && r[0] === ""));
}
function parseObjects(text, options = {}) {
  const rows = parse(text, options);
  if (rows.length === 0) return [];
  const headers = rows[0];
  return rows.slice(1).map((cells) => {
    const obj = {};
    headers.forEach((header, idx) => {
      obj[header] = cells[idx] ?? "";
    });
    return obj;
  });
}
function escapeField(value, delimiter = ",") {
  if (value === null || value === void 0) return "";
  const str = String(value);
  if (str.includes(delimiter) || str.includes('"') || str.includes("\n") || str.includes("\r")) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}
function stringify(rows, options = {}) {
  const delimiter = options.delimiter ?? ",";
  const newline = options.newline ?? "\r\n";
  if (rows.length === 0) {
    return options.headers ? options.headers.map((h) => escapeField(h, delimiter)).join(delimiter) : "";
  }
  const first = rows[0];
  if (Array.isArray(first)) {
    const lines2 = rows.map(
      (cells) => cells.map((c) => escapeField(c, delimiter)).join(delimiter)
    );
    if (options.headers) {
      lines2.unshift(
        options.headers.map((h) => escapeField(h, delimiter)).join(delimiter)
      );
    }
    return lines2.join(newline);
  }
  const objects = rows;
  const headers = options.headers ?? Object.keys(objects[0]);
  const lines = [headers.map((h) => escapeField(h, delimiter)).join(delimiter)];
  for (const obj of objects) {
    lines.push(headers.map((h) => escapeField(obj[h], delimiter)).join(delimiter));
  }
  return lines.join(newline);
}
function detectDelimiter(text) {
  const firstLine = text.split(/\r\n|\r|\n/, 1)[0] ?? "";
  const candidates = [",", ";", "	", "|"];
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
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  detectDelimiter,
  escapeField,
  parse,
  parseObjects,
  stringify
});
//# sourceMappingURL=index.cjs.map