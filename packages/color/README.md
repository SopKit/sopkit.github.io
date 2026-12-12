# `@sopkit/color`

[![npm version](https://img.shields.io/npm/v/@sopkit/color.svg?style=flat-square&color=06b6d4)](https://www.npmjs.com/package/@sopkit/color)
[![npm downloads](https://img.shields.io/npm/dm/@sopkit/color.svg?style=flat-square&color=22c55e)](https://www.npmjs.com/package/@sopkit/color)
[![License: SopKit Non-Commercial](https://img.shields.io/badge/License-SopKit%20Non--Commercial-orange.svg?style=flat-square)](./LICENSE)
[![Zero Dependencies](https://img.shields.io/badge/dependencies-0-success.svg?style=flat-square)](https://sopkit.space/packages/color/)

Ultra-fast, zero-dependency color conversion between HEX, RGB, RGBA, and HSL. Part of the [SopKit](https://sopkit.space/) utility ecosystem.

[Package docs](https://sopkit.space/packages/color/) · [Live tool](https://sopkit.space/color-converter/)

## Features

- HEX ↔ RGB ↔ HSL conversions with typed channel objects
- Zero dependencies, strictly typed, dual ESM + CJS
- Tree-shakeable (`sideEffects: false`)

## Installation

```bash
npm install @sopkit/color
# or
pnpm add @sopkit/color
yarn add @sopkit/color
bun add @sopkit/color
```

## Usage

### ESM

```typescript
import { hexToRgb, rgbToHex, rgbToHsl, hslToRgb } from "@sopkit/color";

hexToRgb("#38bdf8");        // { r: 56, g: 189, b: 248 }
rgbToHex(56, 189, 248);     // "#38bdf8"
rgbToHsl(56, 189, 248);     // { h: 198, s: 93, l: 60 }
hslToRgb(198, 93, 60);      // { r: 58, g: 191, b: 248 }
```

### CommonJS

```javascript
const { hexToRgb } = require("@sopkit/color");
```

### TypeScript

Types ship with the package (`dist/index.d.ts`) — no `@types/*` install needed:

```typescript
import { hexToRgb } from "@sopkit/color";
```

## CDN / Browser (no build step)

Use it directly in the browser as an ES module:

```html
<script type="module">
  import { hexToRgb } from "https://cdn.jsdelivr.net/npm/@sopkit/color@1.0.2/+esm";
</script>
```

| CDN | URL |
| :--- | :--- |
| jsDelivr (ESM bundle) | `https://cdn.jsdelivr.net/npm/@sopkit/color@1.0.2/+esm` |
| jsDelivr (file) | `https://cdn.jsdelivr.net/npm/@sopkit/color@1.0.2/dist/index.js` |
| unpkg | `https://unpkg.com/@sopkit/color@1.0.2/dist/index.js` |
| unpkg (module) | `https://unpkg.com/@sopkit/color@1.0.2/dist/index.js?module` |
| esm.sh | `https://esm.sh/@sopkit/color@1.0.2` |

## API Reference

| Export | Description |
| :--- | :--- |
| `hexToRgb(hex: string): RGB` | Parses a HEX color into `{ r, g, b }` channels. |
| `rgbToHex(r: number, g: number, b: number): string` | Formats RGB channels as a HEX string. |
| `rgbToHsl(r: number, g: number, b: number): HSL` | Converts RGB to `{ h, s, l }`. |
| `hslToRgb(h: number, s: number, l: number): RGB` | Converts HSL back to RGB. |
| `RGB / RGBA / HSL` | Exported TypeScript interfaces for channel objects. |

## License

SopKit Non-Commercial License — see [LICENSE](./LICENSE) (`SEE LICENSE IN LICENSE`).
Free for personal and non-commercial use; commercial use requires permission.

Part of [SopKit](https://sopkit.space/) — 977 free browser-based tools, no signup.
