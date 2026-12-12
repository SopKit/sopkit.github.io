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
  buildQuery: () => buildQuery,
  encodeQueryComponent: () => encodeQueryComponent,
  getQueryParam: () => getQueryParam,
  isValidUrl: () => isValidUrl,
  joinUrl: () => joinUrl,
  normalizeUrl: () => normalizeUrl,
  parseQuery: () => parseQuery,
  removeQueryParam: () => removeQueryParam,
  setQueryParam: () => setQueryParam
});
module.exports = __toCommonJS(index_exports);
var TRACKING_PARAMS = /* @__PURE__ */ new Set([
  "gclid",
  "fbclid",
  "msclkid",
  "mc_cid",
  "mc_eid",
  "igshid",
  "_ga"
]);
function parseQuery(input) {
  if (typeof input !== "string") throw new TypeError("Input must be a string");
  let query = input;
  const hashIndex = query.indexOf("#");
  if (hashIndex !== -1) query = query.slice(0, hashIndex);
  const questionIndex = query.indexOf("?");
  if (questionIndex !== -1) query = query.slice(questionIndex + 1);
  else if (/^[a-z][a-z0-9+.-]*:\/\//i.test(query)) query = "";
  const params = {};
  if (query === "") return params;
  for (const pair of query.split("&")) {
    if (pair === "") continue;
    const eq = pair.indexOf("=");
    const rawKey = eq === -1 ? pair : pair.slice(0, eq);
    const rawValue = eq === -1 ? "" : pair.slice(eq + 1);
    const key = decodeComponent(rawKey);
    const value = decodeComponent(rawValue);
    const existing = params[key];
    if (existing === void 0) params[key] = value;
    else if (Array.isArray(existing)) existing.push(value);
    else params[key] = [existing, value];
  }
  return params;
}
function decodeComponent(value) {
  try {
    return decodeURIComponent(value.replace(/\+/g, " "));
  } catch {
    return value;
  }
}
function encodeQueryComponent(value) {
  return encodeURIComponent(value).replace(
    /[!'()*]/g,
    (ch) => `%${ch.charCodeAt(0).toString(16).toUpperCase()}`
  );
}
function buildQuery(params) {
  const parts = [];
  for (const [key, value] of Object.entries(params)) {
    if (value === null || value === void 0) continue;
    const values = Array.isArray(value) ? value : [value];
    for (const item of values) {
      if (item === null || item === void 0) continue;
      parts.push(`${encodeQueryComponent(key)}=${encodeQueryComponent(String(item))}`);
    }
  }
  return parts.join("&");
}
function getQueryParam(input, key) {
  const value = parseQuery(input)[key];
  if (value === void 0) return null;
  return Array.isArray(value) ? value[0] : value;
}
function setQueryParam(url, key, value) {
  const hashIndex = url.indexOf("#");
  const hash = hashIndex === -1 ? "" : url.slice(hashIndex);
  const withoutHash = hashIndex === -1 ? url : url.slice(0, hashIndex);
  const questionIndex = withoutHash.indexOf("?");
  const base = questionIndex === -1 ? withoutHash : withoutHash.slice(0, questionIndex);
  const params = parseQuery(withoutHash);
  if (value === null || value === void 0) delete params[key];
  else params[key] = Array.isArray(value) ? value.filter((v) => v !== null && v !== void 0).map(String) : String(value);
  const query = buildQuery(params);
  return query ? `${base}?${query}${hash}` : `${base}${hash}`;
}
function removeQueryParam(url, key) {
  return setQueryParam(url, key, null);
}
function isValidUrl(input, protocols) {
  try {
    const url = new URL(input);
    return protocols ? protocols.includes(url.protocol) : true;
  } catch {
    return false;
  }
}
function normalizeUrl(input, options = {}) {
  const url = new URL(input);
  url.protocol = url.protocol.toLowerCase();
  url.hostname = url.hostname.toLowerCase();
  if (url.protocol === "http:" && url.port === "80" || url.protocol === "https:" && url.port === "443") {
    url.port = "";
  }
  if ((options.stripTrailingSlash ?? true) && url.pathname.length > 1) {
    url.pathname = url.pathname.replace(/\/+$/, "");
  }
  if (options.stripHash) url.hash = "";
  const params = parseQuery(url.search);
  if (options.stripTracking) {
    for (const key of Object.keys(params)) {
      if (key.startsWith("utm_") || TRACKING_PARAMS.has(key)) delete params[key];
    }
  }
  const entries = Object.entries(params);
  if (options.sortQuery ?? true) {
    entries.sort(([a], [b]) => a < b ? -1 : a > b ? 1 : 0);
  }
  const query = buildQuery(Object.fromEntries(entries));
  url.search = query ? `?${query}` : "";
  return url.toString();
}
function joinUrl(base, ...parts) {
  const segments = [base, ...parts].filter((part) => part !== "");
  if (segments.length === 0) return "";
  let result = segments[0].replace(/\/+$/, "");
  for (const part of segments.slice(1)) {
    result += `/${part.replace(/^\/+|\/+$/g, "")}`;
  }
  return result;
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  buildQuery,
  encodeQueryComponent,
  getQueryParam,
  isValidUrl,
  joinUrl,
  normalizeUrl,
  parseQuery,
  removeQueryParam,
  setQueryParam
});
//# sourceMappingURL=index.cjs.map