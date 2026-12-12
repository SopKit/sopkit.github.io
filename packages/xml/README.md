# `@sopkit/xml`

[![npm version](https://img.shields.io/npm/v/@sopkit/xml.svg?style=flat-square&color=06b6d4)](https://www.npmjs.com/package/@sopkit/xml)
[![npm downloads](https://img.shields.io/npm/dm/@sopkit/xml.svg?style=flat-square&color=22c55e)](https://www.npmjs.com/package/@sopkit/xml)
[![License: SopKit Non-Commercial](https://img.shields.io/badge/License-SopKit%20Non--Commercial-orange.svg?style=flat-square)](./LICENSE)
[![Zero Dependencies](https://img.shields.io/badge/dependencies-0-success.svg?style=flat-square)](https://sopkit.space/packages/xml/)

Lightweight XML validator, formatter, and minifier with customizable indentation. Part of the [SopKit](https://sopkit.space/) utility ecosystem.

[Package docs](https://sopkit.space/packages/xml/) · [Live tool](https://sopkit.space/xml-formatter/)

## Features

- Well-formedness validation with error messages
- Indentation-aware formatting and minification
- Zero dependencies, strictly typed, dual ESM + CJS

## Installation

```bash
npm install @sopkit/xml
# or
pnpm add @sopkit/xml
yarn add @sopkit/xml
bun add @sopkit/xml
```

## Usage

### ESM

```typescript
import { validate, format, minify } from "@sopkit/xml";

validate("<root><a>1</a></root>"); // { valid: true }
format("<root><a>1</a></root>", 2); // indented XML
minify("<root>\n  <a>1</a>\n</root>"); // "<root><a>1</a></root>"
```

### CommonJS

```javascript
const { validate } = require("@sopkit/xml");
```

### TypeScript

Types ship with the package (`dist/index.d.ts`) — no `@types/*` install needed:

```typescript
import { validate } from "@sopkit/xml";
```

## CDN / Browser (no build step)

Use it directly in the browser as an ES module:

```html
<script type="module">
  import { validate } from "https://cdn.jsdelivr.net/npm/@sopkit/xml@1.0.1/+esm";
</script>
```

| CDN | URL |
| :--- | :--- |
| jsDelivr (ESM bundle) | `https://cdn.jsdelivr.net/npm/@sopkit/xml@1.0.1/+esm` |
| jsDelivr (file) | `https://cdn.jsdelivr.net/npm/@sopkit/xml@1.0.1/dist/index.js` |
| unpkg | `https://unpkg.com/@sopkit/xml@1.0.1/dist/index.js` |
| unpkg (module) | `https://unpkg.com/@sopkit/xml@1.0.1/dist/index.js?module` |
| esm.sh | `https://esm.sh/@sopkit/xml@1.0.1` |

## API Reference

| Export | Description |
| :--- | :--- |
| `validate(xml: string): ValidationResult` | `{ valid, error? }`. |
| `format(xml: string, indentSize?: number): string` | Pretty-prints with the given indent (default 2). |
| `minify(xml: string): string` | Strips insignificant whitespace. |
| `ValidationResult` | Exported TypeScript interface. |

## License

SopKit Non-Commercial License — see [LICENSE](./LICENSE) (`SEE LICENSE IN LICENSE`).
Free for personal and non-commercial use; commercial use requires permission.

Part of [SopKit](https://sopkit.space/) — 977 free browser-based tools, no signup.
