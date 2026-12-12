# `@sopkit/password`

[![npm version](https://img.shields.io/npm/v/@sopkit/password.svg?style=flat-square&color=06b6d4)](https://www.npmjs.com/package/@sopkit/password)
[![npm downloads](https://img.shields.io/npm/dm/@sopkit/password.svg?style=flat-square&color=22c55e)](https://www.npmjs.com/package/@sopkit/password)
[![License: SopKit Non-Commercial](https://img.shields.io/badge/License-SopKit%20Non--Commercial-orange.svg?style=flat-square)](./LICENSE)
[![Zero Dependencies](https://img.shields.io/badge/dependencies-0-success.svg?style=flat-square)](https://sopkit.space/packages/password/)

Secure password generator and strength/entropy analyzer with actionable suggestions. Part of the [SopKit](https://sopkit.space/) utility ecosystem.

[Package docs](https://sopkit.space/packages/password/) · [Live tool](https://sopkit.space/password-generator/)

## Features

- Cryptographically secure generation with charset controls
- Entropy scoring with a five-level strength label and suggestions
- Zero dependencies, strictly typed, dual ESM + CJS

## Installation

```bash
npm install @sopkit/password
# or
pnpm add @sopkit/password
yarn add @sopkit/password
bun add @sopkit/password
```

## Usage

### ESM

```typescript
import { generate, analyze } from "@sopkit/password";

generate({ length: 24, symbols: true }); // e.g. "X7!kQ2..."
analyze("correct horse battery staple");
// { score: 4, label: "very-strong", entropy: 160, suggestions: [...] }
```

### CommonJS

```javascript
const { generate } = require("@sopkit/password");
```

### TypeScript

Types ship with the package (`dist/index.d.ts`) — no `@types/*` install needed:

```typescript
import { generate } from "@sopkit/password";
```

## CDN / Browser (no build step)

Use it directly in the browser as an ES module:

```html
<script type="module">
  import { generate } from "https://cdn.jsdelivr.net/npm/@sopkit/password@1.0.2/+esm";
</script>
```

| CDN | URL |
| :--- | :--- |
| jsDelivr (ESM bundle) | `https://cdn.jsdelivr.net/npm/@sopkit/password@1.0.2/+esm` |
| jsDelivr (file) | `https://cdn.jsdelivr.net/npm/@sopkit/password@1.0.2/dist/index.js` |
| unpkg | `https://unpkg.com/@sopkit/password@1.0.2/dist/index.js` |
| unpkg (module) | `https://unpkg.com/@sopkit/password@1.0.2/dist/index.js?module` |
| esm.sh | `https://esm.sh/@sopkit/password@1.0.2` |

## API Reference

| Export | Description |
| :--- | :--- |
| `generate(options?: GeneratorOptions): string` | Options: `length`, `uppercase`, `lowercase`, `numbers`, `symbols`. |
| `analyze(password: string): StrengthResult` | `{ score, label, entropy, suggestions }`. |
| `GeneratorOptions / StrengthResult` | Exported TypeScript interfaces. |

## License

SopKit Non-Commercial License — see [LICENSE](./LICENSE) (`SEE LICENSE IN LICENSE`).
Free for personal and non-commercial use; commercial use requires permission.

Part of [SopKit](https://sopkit.space/) — 977 free browser-based tools, no signup.
