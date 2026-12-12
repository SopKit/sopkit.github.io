# `@sopkit/url`

[![npm version](https://img.shields.io/npm/v/@sopkit/url.svg?style=flat-square&color=06b6d4)](https://www.npmjs.com/package/@sopkit/url)
[![npm downloads](https://img.shields.io/npm/dm/@sopkit/url.svg?style=flat-square&color=22c55e)](https://www.npmjs.com/package/@sopkit/url)
[![License: SopKit Non-Commercial](https://img.shields.io/badge/License-SopKit%20Non--Commercial-orange.svg?style=flat-square)](./LICENSE)
[![Zero Dependencies](https://img.shields.io/badge/dependencies-0-success.svg?style=flat-square)](https://sopkit.space/packages/url/)

URL and query-string helpers: parse/build query strings, rewrite parameters, and normalise URLs for canonicalisation. Part of the [SopKit](https://sopkit.space/) utility ecosystem.

[Package docs](https://sopkit.space/packages/url/)

## Features

- Repeated-key aware query parsing; `%20` slug-safe encoding
- Set/remove parameters on relative or absolute URLs, preserving fragments
- Canonical normalisation: host casing, default ports, sorted query, tracking-param stripping

## Installation

```bash
npm install @sopkit/url
# or
pnpm add @sopkit/url
yarn add @sopkit/url
bun add @sopkit/url
```

## Usage

### ESM

```typescript
import { parseQuery, buildQuery, setQueryParam, normalizeUrl } from "@sopkit/url";

parseQuery("?a=1&b=2&b=3");                 // { a: "1", b: ["2", "3"] }
buildQuery({ q: "hello world", page: 2 });  // "q=hello%20world&page=2"
setQueryParam("/search?q=a#top", "page", 2);// "/search?q=a&page=2#top"
normalizeUrl("HTTPS://SopKit.Space:443/packages/?b=2&a=1");
// "https://sopkit.space/packages?a=1&b=2"
```

### CommonJS

```javascript
const { parseQuery } = require("@sopkit/url");
```

### TypeScript

Types ship with the package (`dist/index.d.ts`) — no `@types/*` install needed:

```typescript
import { parseQuery } from "@sopkit/url";
```

## CDN / Browser (no build step)

Use it directly in the browser as an ES module:

```html
<script type="module">
  import { parseQuery } from "https://cdn.jsdelivr.net/npm/@sopkit/url@1.0.0/+esm";
</script>
```

| CDN | URL |
| :--- | :--- |
| jsDelivr (ESM bundle) | `https://cdn.jsdelivr.net/npm/@sopkit/url@1.0.0/+esm` |
| jsDelivr (file) | `https://cdn.jsdelivr.net/npm/@sopkit/url@1.0.0/dist/index.js` |
| unpkg | `https://unpkg.com/@sopkit/url@1.0.0/dist/index.js` |
| unpkg (module) | `https://unpkg.com/@sopkit/url@1.0.0/dist/index.js?module` |
| esm.sh | `https://esm.sh/@sopkit/url@1.0.0` |

## API Reference

| Export | Description |
| :--- | :--- |
| `parseQuery(input: string): QueryParams` | Query string or full URL; repeated keys become arrays. |
| `buildQuery(params: Record<string, QueryValue | QueryValue[]>): string` | Skips null/undefined; spaces encode as `%20`. |
| `encodeQueryComponent(value: string): string` | Strict percent-encoding for one key/value. |
| `getQueryParam(input, key): string | null` | First value of a parameter. |
| `setQueryParam(url, key, value) / removeQueryParam(url, key)` | Rewrites a parameter, preserving path and fragment. |
| `isValidUrl(input: string, protocols?: string[]): boolean` | Absolute-URL check, optionally protocol-restricted. |
| `normalizeUrl(input: string, options?: NormalizeOptions): string` | Options: `sortQuery`, `stripHash`, `stripTracking`, `stripTrailingSlash`. |
| `joinUrl(base: string, ...parts: string[]): string` | Joins path segments with single slashes. |
| `QueryValue / QueryParams / NormalizeOptions` | Exported TypeScript types. |

## License

SopKit Non-Commercial License — see [LICENSE](./LICENSE) (`SEE LICENSE IN LICENSE`).
Free for personal and non-commercial use; commercial use requires permission.

Part of [SopKit](https://sopkit.space/) — 977 free browser-based tools, no signup.
