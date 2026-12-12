# `@sopkit/json`

[![npm version](https://img.shields.io/npm/v/@sopkit/json.svg?style=flat-square&color=06b6d4)](https://www.npmjs.com/package/@sopkit/json)
[![npm downloads](https://img.shields.io/npm/dm/@sopkit/json.svg?style=flat-square&color=22c55e)](https://www.npmjs.com/package/@sopkit/json)
[![License: SopKit Non-Commercial](https://img.shields.io/badge/License-SopKit%20Non--Commercial-orange.svg?style=flat-square)](./LICENSE)
[![Zero Dependencies](https://img.shields.io/badge/dependencies-0-success.svg?style=flat-square)](https://sopkit.space/packages/json/)

JSON validator with line/column error detection, pretty formatter, and minifier. Part of the [SopKit](https://sopkit.space/) utility ecosystem.

[Package docs](https://sopkit.space/packages/json/) · [Live tool](https://sopkit.space/json-formatter/)

## Features

- Precise line/column syntax error reporting
- Configurable indentation formatting and minification
- Zero dependencies, strictly typed, dual ESM + CJS

## Installation

```bash
npm install @sopkit/json
# or
pnpm add @sopkit/json
yarn add @sopkit/json
bun add @sopkit/json
```

## Usage

### ESM

```typescript
import { validate, format, minify } from "@sopkit/json";

validate('{"a":1}');        // { valid: true, data: { a: 1 } }
validate("{invalid}");      // { valid: false, error: "...", line: 1, column: 2 }
format('{"a":1}', { space: 2 }); // pretty-printed JSON
minify('{ "a" : 1 }');      // '{"a":1}' 
```

### CommonJS

```javascript
const { validate } = require("@sopkit/json");
```

### TypeScript

Types ship with the package (`dist/index.d.ts`) — no `@types/*` install needed:

```typescript
import { validate } from "@sopkit/json";
```

## CDN / Browser (no build step)

Use it directly in the browser as an ES module:

```html
<script type="module">
  import { validate } from "https://cdn.jsdelivr.net/npm/@sopkit/json@1.0.2/+esm";
</script>
```

| CDN | URL |
| :--- | :--- |
| jsDelivr (ESM bundle) | `https://cdn.jsdelivr.net/npm/@sopkit/json@1.0.2/+esm` |
| jsDelivr (file) | `https://cdn.jsdelivr.net/npm/@sopkit/json@1.0.2/dist/index.js` |
| unpkg | `https://unpkg.com/@sopkit/json@1.0.2/dist/index.js` |
| unpkg (module) | `https://unpkg.com/@sopkit/json@1.0.2/dist/index.js?module` |
| esm.sh | `https://esm.sh/@sopkit/json@1.0.2` |

## API Reference

| Export | Description |
| :--- | :--- |
| `validate(jsonStr: string): ValidationResult` | `{ valid, data?, error?, line?, column? }`. |
| `format(jsonStr: string, options?: FormatOptions): string` | Pretty-prints; `options.space` sets indent (default 2). |
| `minify(jsonStr: string): string` | Strips insignificant whitespace. |
| `FormatOptions / ValidationResult` | Exported TypeScript interfaces. |

## License

SopKit Non-Commercial License — see [LICENSE](./LICENSE) (`SEE LICENSE IN LICENSE`).
Free for personal and non-commercial use; commercial use requires permission.

Part of [SopKit](https://sopkit.space/) — 977 free browser-based tools, no signup.
