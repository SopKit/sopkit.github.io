# `@sopkit/text`

[![npm version](https://img.shields.io/npm/v/@sopkit/text.svg?style=flat-square&color=06b6d4)](https://www.npmjs.com/package/@sopkit/text)
[![npm downloads](https://img.shields.io/npm/dm/@sopkit/text.svg?style=flat-square&color=22c55e)](https://www.npmjs.com/package/@sopkit/text)
[![License: SopKit Non-Commercial](https://img.shields.io/badge/License-SopKit%20Non--Commercial-orange.svg?style=flat-square)](./LICENSE)
[![Zero Dependencies](https://img.shields.io/badge/dependencies-0-success.svg?style=flat-square)](https://sopkit.space/packages/text/)

Text helpers: case conversions, truncation, word counting, reading time, and HTML stripping/entity decoding. Part of the [SopKit](https://sopkit.space/) utility ecosystem.

[Package docs](https://sopkit.space/packages/text/)

## Features

- camel/Pascal/snake/kebab/CONSTANT/title/sentence case from any input style
- Word-boundary truncation, word count, and reading-time estimates
- HTML stripping plus entity encode/decode

## Installation

```bash
npm install @sopkit/text
# or
pnpm add @sopkit/text
yarn add @sopkit/text
bun add @sopkit/text
```

## Usage

### ESM

```typescript
import { camelCase, truncate, readingTime, stripHtml } from "@sopkit/text";

camelCase("hello brave world");        // "helloBraveWorld"
truncate("Hello brave new world", 12, { wordBoundary: true }); // "Hello…"
readingTime(article).text;             // "4 min read"
stripHtml("<p>Hello <b>world</b> &amp; friends</p>"); // "Hello world & friends"
```

### CommonJS

```javascript
const { camelCase } = require("@sopkit/text");
```

### TypeScript

Types ship with the package (`dist/index.d.ts`) — no `@types/*` install needed:

```typescript
import { camelCase } from "@sopkit/text";
```

## CDN / Browser (no build step)

Use it directly in the browser as an ES module:

```html
<script type="module">
  import { camelCase } from "https://cdn.jsdelivr.net/npm/@sopkit/text@1.0.0/+esm";
</script>
```

| CDN | URL |
| :--- | :--- |
| jsDelivr (ESM bundle) | `https://cdn.jsdelivr.net/npm/@sopkit/text@1.0.0/+esm` |
| jsDelivr (file) | `https://cdn.jsdelivr.net/npm/@sopkit/text@1.0.0/dist/index.js` |
| unpkg | `https://unpkg.com/@sopkit/text@1.0.0/dist/index.js` |
| unpkg (module) | `https://unpkg.com/@sopkit/text@1.0.0/dist/index.js?module` |
| esm.sh | `https://esm.sh/@sopkit/text@1.0.0` |

## API Reference

| Export | Description |
| :--- | :--- |
| `splitWords(text: string): string[]` | Splits on humps, acronyms, and separators. |
| `camelCase / pascalCase / snakeCase / kebabCase / constantCase / titleCase / sentenceCase` | Case conversions accepting any input style. |
| `truncate(text, maxLength, options?): string` | Options: `ellipsis`, `wordBoundary`. |
| `wordCount(text: string): number` | Whitespace-separated word count. |
| `readingTime(text, wordsPerMinute?): ReadingTimeResult` | `{ words, minutes, text }` (default 200 wpm). |
| `stripHtml(html: string): string` | Removes tags/comments/script/style, decodes entities. |
| `decodeEntities(text) / encodeEntities(text)` | Named + numeric entity decoding; HTML escaping. |
| `TruncateOptions / ReadingTimeResult` | Exported TypeScript interfaces. |

## License

SopKit Non-Commercial License — see [LICENSE](./LICENSE) (`SEE LICENSE IN LICENSE`).
Free for personal and non-commercial use; commercial use requires permission.

Part of [SopKit](https://sopkit.space/) — 977 free browser-based tools, no signup.
