# `@sopkit/slug`

[![npm version](https://img.shields.io/npm/v/@sopkit/slug.svg?style=flat-square&color=06b6d4)](https://www.npmjs.com/package/@sopkit/slug)
[![npm downloads](https://img.shields.io/npm/dm/@sopkit/slug.svg?style=flat-square&color=22c55e)](https://www.npmjs.com/package/@sopkit/slug)
[![License: SopKit Non-Commercial](https://img.shields.io/badge/License-SopKit%20Non--Commercial-orange.svg?style=flat-square)](./LICENSE)
[![Zero Dependencies](https://img.shields.io/badge/dependencies-0-success.svg?style=flat-square)](https://sopkit.space/packages/slug/)

Accent-normalized, multilingual URL slug generator for SEO-friendly routing. Part of the [SopKit](https://sopkit.space/) utility ecosystem.

[Package docs](https://sopkit.space/packages/slug/) · [Live tool](https://sopkit.space/slug-generator/)

## Features

- Diacritics/accent normalization (Café → cafe)
- Custom separator, lowercase, and strict modes
- Zero dependencies, strictly typed, dual ESM + CJS

## Installation

```bash
npm install @sopkit/slug
# or
pnpm add @sopkit/slug
yarn add @sopkit/slug
bun add @sopkit/slug
```

## Usage

### ESM

```typescript
import { slugify, isValid } from "@sopkit/slug";

slugify("Café & Résumé!");                    // "cafe-resume"
slugify("Hello World", { separator: "_" });   // "hello_world"
isValid("cafe-resume");                       // true
```

### CommonJS

```javascript
const { slugify } = require("@sopkit/slug");
```

### TypeScript

Types ship with the package (`dist/index.d.ts`) — no `@types/*` install needed:

```typescript
import { slugify } from "@sopkit/slug";
```

## CDN / Browser (no build step)

Use it directly in the browser as an ES module:

```html
<script type="module">
  import { slugify } from "https://cdn.jsdelivr.net/npm/@sopkit/slug@1.0.2/+esm";
</script>
```

| CDN | URL |
| :--- | :--- |
| jsDelivr (ESM bundle) | `https://cdn.jsdelivr.net/npm/@sopkit/slug@1.0.2/+esm` |
| jsDelivr (file) | `https://cdn.jsdelivr.net/npm/@sopkit/slug@1.0.2/dist/index.js` |
| unpkg | `https://unpkg.com/@sopkit/slug@1.0.2/dist/index.js` |
| unpkg (module) | `https://unpkg.com/@sopkit/slug@1.0.2/dist/index.js?module` |
| esm.sh | `https://esm.sh/@sopkit/slug@1.0.2` |

## API Reference

| Export | Description |
| :--- | :--- |
| `slugify(text: string, options?: SlugOptions): string` | Options: `separator` (default `-`), `lowercase`, `strict`. |
| `isValid(slug: string, separator?: string): boolean` | Whether a string conforms to slug format. |
| `SlugOptions` | Exported TypeScript interface. |

## License

SopKit Non-Commercial License — see [LICENSE](./LICENSE) (`SEE LICENSE IN LICENSE`).
Free for personal and non-commercial use; commercial use requires permission.

Part of [SopKit](https://sopkit.space/) — 977 free browser-based tools, no signup.
