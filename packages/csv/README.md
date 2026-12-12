# `@sopkit/csv`

[![npm version](https://img.shields.io/npm/v/@sopkit/csv.svg?style=flat-square&color=06b6d4)](https://www.npmjs.com/package/@sopkit/csv)
[![npm downloads](https://img.shields.io/npm/dm/@sopkit/csv.svg?style=flat-square&color=22c55e)](https://www.npmjs.com/package/@sopkit/csv)
[![License: SopKit Non-Commercial](https://img.shields.io/badge/License-SopKit%20Non--Commercial-orange.svg?style=flat-square)](./LICENSE)
[![Zero Dependencies](https://img.shields.io/badge/dependencies-0-success.svg?style=flat-square)](https://sopkit.space/packages/csv/)

Zero-dependency CSV parser and stringifier with RFC 4180 quoting, custom delimiters, and header-row support. Part of the [SopKit](https://sopkit.space/) utility ecosystem.

[Package docs](https://sopkit.space/packages/csv/)

## Features

- RFC 4180 quoting: embedded delimiters, quotes, and newlines
- Header-row objects, custom delimiters (TSV/PSV), delimiter detection
- Zero dependencies, strictly typed, dual ESM + CJS

## Installation

```bash
npm install @sopkit/csv
# or
pnpm add @sopkit/csv
yarn add @sopkit/csv
bun add @sopkit/csv
```

## Usage

### ESM

```typescript
import { parse, parseObjects, stringify, detectDelimiter } from "@sopkit/csv";

parse('name,age\n"Ada, A.",36');
// [["name", "age"], ["Ada, A.", "36"]]

parseObjects("name,age\nAda,36");
// [{ name: "Ada", age: "36" }]

stringify([{ name: "Ada, A.", age: 36 }]);
// 'name,age\r\n"Ada, A.",36'

detectDelimiter("a;b;c"); // ";"
```

### CommonJS

```javascript
const { parse } = require("@sopkit/csv");
```

### TypeScript

Types ship with the package (`dist/index.d.ts`) — no `@types/*` install needed:

```typescript
import { parse } from "@sopkit/csv";
```

## CDN / Browser (no build step)

Use it directly in the browser as an ES module:

```html
<script type="module">
  import { parse } from "https://cdn.jsdelivr.net/npm/@sopkit/csv@1.0.0/+esm";
</script>
```

| CDN | URL |
| :--- | :--- |
| jsDelivr (ESM bundle) | `https://cdn.jsdelivr.net/npm/@sopkit/csv@1.0.0/+esm` |
| jsDelivr (file) | `https://cdn.jsdelivr.net/npm/@sopkit/csv@1.0.0/dist/index.js` |
| unpkg | `https://unpkg.com/@sopkit/csv@1.0.0/dist/index.js` |
| unpkg (module) | `https://unpkg.com/@sopkit/csv@1.0.0/dist/index.js?module` |
| esm.sh | `https://esm.sh/@sopkit/csv@1.0.0` |

## API Reference

| Export | Description |
| :--- | :--- |
| `parse(text: string, options?: CsvParseOptions): string[][]` | Parses CSV into rows of fields. Options: `delimiter`, `skipEmptyLines`. |
| `parseObjects(text: string, options?: CsvParseOptions): Record<string, string>[]` | Parses with a header row into objects. |
| `stringify(rows: CsvCell[][] | Record<string, CsvCell>[], options?: CsvStringifyOptions): string` | Serialises rows/objects. Options: `delimiter`, `newline`, `headers`. |
| `escapeField(value: CsvCell, delimiter?: string): string` | Quotes one field only when needed. |
| `detectDelimiter(text: string): string` | Guesses `,` `;` tab or `|` from the first line. |
| `CsvParseOptions / CsvStringifyOptions / CsvCell` | Exported TypeScript types. |

## License

SopKit Non-Commercial License — see [LICENSE](./LICENSE) (`SEE LICENSE IN LICENSE`).
Free for personal and non-commercial use; commercial use requires permission.

Part of [SopKit](https://sopkit.space/) — 977 free browser-based tools, no signup.
