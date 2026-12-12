# `@sopkit/base64`

[![npm version](https://img.shields.io/npm/v/@sopkit/base64.svg?style=flat-square&color=06b6d4)](https://www.npmjs.com/package/@sopkit/base64)
[![npm downloads](https://img.shields.io/npm/dm/@sopkit/base64.svg?style=flat-square&color=22c55e)](https://www.npmjs.com/package/@sopkit/base64)
[![License: SopKit Non-Commercial](https://img.shields.io/badge/License-SopKit%20Non--Commercial-orange.svg?style=flat-square)](./LICENSE)
[![Zero Dependencies](https://img.shields.io/badge/dependencies-0-success.svg?style=flat-square)](https://sopkit.space/packages/base64/)

Premium, lightweight Base64 utility for browser and Node.js with URL-safe encoding/decoding. Part of the [SopKit](https://sopkit.space/) utility ecosystem.

[Package docs](https://sopkit.space/packages/base64/) · [Live tool](https://sopkit.space/base64-encode/)

## Features

- Full Unicode/UTF-8 support (unlike raw `btoa`/`atob`, which fail on emojis)
- URL-safe variant (`+` → `-`, `/` → `_`, padding stripped)
- Zero dependencies, strictly typed, dual ESM + CJS

## Installation

```bash
npm install @sopkit/base64
# or
pnpm add @sopkit/base64
yarn add @sopkit/base64
bun add @sopkit/base64
```

## Usage

### ESM

```typescript
import { encode, decode, urlEncode, urlDecode, isValid } from "@sopkit/base64";

const encoded = encode("Hello World 🚀"); // "SGVsbG8gV29ybGQg8J+agA=="
decode(encoded);                            // "Hello World 🚀"
urlEncode("Hello World 🚀");                // "SGVsbG8gV29ybGQg8J-agA"
urlDecode("SGVsbG8gV29ybGQg8J-agA");        // "Hello World 🚀"
isValid(encoded);                           // true
```

### CommonJS

```javascript
const { encode } = require("@sopkit/base64");
```

### TypeScript

Types ship with the package (`dist/index.d.ts`) — no `@types/*` install needed:

```typescript
import { encode } from "@sopkit/base64";
```

## CDN / Browser (no build step)

Use it directly in the browser as an ES module:

```html
<script type="module">
  import { encode } from "https://cdn.jsdelivr.net/npm/@sopkit/base64@1.0.2/+esm";
</script>
```

| CDN | URL |
| :--- | :--- |
| jsDelivr (ESM bundle) | `https://cdn.jsdelivr.net/npm/@sopkit/base64@1.0.2/+esm` |
| jsDelivr (file) | `https://cdn.jsdelivr.net/npm/@sopkit/base64@1.0.2/dist/index.js` |
| unpkg | `https://unpkg.com/@sopkit/base64@1.0.2/dist/index.js` |
| unpkg (module) | `https://unpkg.com/@sopkit/base64@1.0.2/dist/index.js?module` |
| esm.sh | `https://esm.sh/@sopkit/base64@1.0.2` |

## API Reference

| Export | Description |
| :--- | :--- |
| `encode(input: string): string` | Standard Base64 encoding with full UTF-8 support. |
| `decode(input: string): string` | Decodes standard Base64 back to a UTF-8 string. |
| `urlEncode(input: string): string` | URL-safe Base64 (`-`/`_`, no padding). |
| `urlDecode(input: string): string` | Decodes URL-safe Base64. |
| `isValid(input: string): boolean` | Whether the string is well-formed Base64. |

## License

SopKit Non-Commercial License — see [LICENSE](./LICENSE) (`SEE LICENSE IN LICENSE`).
Free for personal and non-commercial use; commercial use requires permission.

Part of [SopKit](https://sopkit.space/) — 977 free browser-based tools, no signup.
