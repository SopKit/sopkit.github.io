# `@sopkit/number`

[![npm version](https://img.shields.io/npm/v/@sopkit/number.svg?style=flat-square&color=06b6d4)](https://www.npmjs.com/package/@sopkit/number)
[![npm downloads](https://img.shields.io/npm/dm/@sopkit/number.svg?style=flat-square&color=22c55e)](https://www.npmjs.com/package/@sopkit/number)
[![License: SopKit Non-Commercial](https://img.shields.io/badge/License-SopKit%20Non--Commercial-orange.svg?style=flat-square)](./LICENSE)
[![Zero Dependencies](https://img.shields.io/badge/dependencies-0-success.svg?style=flat-square)](https://sopkit.space/packages/number/)

Number formatting with Indian (lakh/crore) and international digit grouping, compact notation, byte sizes, and ordinals — deterministic, no Intl. Part of the [SopKit](https://sopkit.space/) utility ecosystem.

[Package docs](https://sopkit.space/packages/number/)

## Features

- Indian grouping (1,23,45,678) and lakh/crore compact notation (3.4L, 5.6Cr)
- International grouping and K/M/B/T compact notation
- Byte sizes, ordinals, clamping, and float-safe rounding

## Installation

```bash
npm install @sopkit/number
# or
pnpm add @sopkit/number
yarn add @sopkit/number
bun add @sopkit/number
```

## Usage

### ESM

```typescript
import { formatIndian, formatCompactIndian, formatBytes, ordinal } from "@sopkit/number";

formatIndian(12345678.5);     // "1,23,45,678.5"
formatCompactIndian(340000);  // "3.4L"
formatCompactIndian(56000000);// "5.6Cr"
formatBytes(1536);            // "1.5 KiB"
ordinal(21);                  // "21st"
```

### CommonJS

```javascript
const { formatIndian } = require("@sopkit/number");
```

### TypeScript

Types ship with the package (`dist/index.d.ts`) — no `@types/*` install needed:

```typescript
import { formatIndian } from "@sopkit/number";
```

## CDN / Browser (no build step)

Use it directly in the browser as an ES module:

```html
<script type="module">
  import { formatIndian } from "https://cdn.jsdelivr.net/npm/@sopkit/number@1.0.0/+esm";
</script>
```

| CDN | URL |
| :--- | :--- |
| jsDelivr (ESM bundle) | `https://cdn.jsdelivr.net/npm/@sopkit/number@1.0.0/+esm` |
| jsDelivr (file) | `https://cdn.jsdelivr.net/npm/@sopkit/number@1.0.0/dist/index.js` |
| unpkg | `https://unpkg.com/@sopkit/number@1.0.0/dist/index.js` |
| unpkg (module) | `https://unpkg.com/@sopkit/number@1.0.0/dist/index.js?module` |
| esm.sh | `https://esm.sh/@sopkit/number@1.0.0` |

## API Reference

| Export | Description |
| :--- | :--- |
| `formatIndian(value: number, decimals?: number): string` | Indian digit grouping (last 3, then pairs). |
| `formatInternational(value: number, decimals?: number): string` | Groups of three. |
| `formatCompact(value: number, decimals?: number): string` | `1.2K`, `3.4M`, `5.6B`, `7.8T`. |
| `formatCompactIndian(value: number, decimals?: number): string` | `1.2K`, `3.4L` (lakh), `5.6Cr` (crore). |
| `formatBytes(bytes: number, options?: FormatBytesOptions): string` | `1.5 KiB`; `{ binary: false }` for KB/MB. |
| `ordinal(value: number): string` | `1st`, `2nd`, `3rd`, `11th`, `21st`. |
| `clamp(value, min, max): number / roundTo(value, decimals?): number` | Range clamping and float-safe rounding. |
| `FormatBytesOptions` | Exported TypeScript interface. |

## License

SopKit Non-Commercial License — see [LICENSE](./LICENSE) (`SEE LICENSE IN LICENSE`).
Free for personal and non-commercial use; commercial use requires permission.

Part of [SopKit](https://sopkit.space/) — 977 free browser-based tools, no signup.
