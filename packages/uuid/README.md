# `@sopkit/uuid`

[![npm version](https://img.shields.io/npm/v/@sopkit/uuid.svg?style=flat-square&color=06b6d4)](https://www.npmjs.com/package/@sopkit/uuid)
[![npm downloads](https://img.shields.io/npm/dm/@sopkit/uuid.svg?style=flat-square&color=22c55e)](https://www.npmjs.com/package/@sopkit/uuid)
[![License: SopKit Non-Commercial](https://img.shields.io/badge/License-SopKit%20Non--Commercial-orange.svg?style=flat-square)](./LICENSE)
[![Zero Dependencies](https://img.shields.io/badge/dependencies-0-success.svg?style=flat-square)](https://sopkit.space/packages/uuid/)

Cryptographically secure UUID v4 (random) and v1 (timestamp) generation and validation. Part of the [SopKit](https://sopkit.space/) utility ecosystem.

[Package docs](https://sopkit.space/packages/uuid/) · [Live tool](https://sopkit.space/uuid-generator/)

## Features

- Secure random v4 and time-based v1 generation
- Validation and version extraction
- Zero dependencies, strictly typed, dual ESM + CJS

## Installation

```bash
npm install @sopkit/uuid
# or
pnpm add @sopkit/uuid
yarn add @sopkit/uuid
bun add @sopkit/uuid
```

## Usage

### ESM

```typescript
import { v4, v1, validate, getVersion } from "@sopkit/uuid";

v4();                    // "9b1deb4d-3b7d-4bad-9bdd-2b0d7b3dcb6d" (random)
v1();                    // time-based UUID
validate(v4());          // true
getVersion(v4());        // 4
```

### CommonJS

```javascript
const { v4 } = require("@sopkit/uuid");
```

### TypeScript

Types ship with the package (`dist/index.d.ts`) — no `@types/*` install needed:

```typescript
import { v4 } from "@sopkit/uuid";
```

## CDN / Browser (no build step)

Use it directly in the browser as an ES module:

```html
<script type="module">
  import { v4 } from "https://cdn.jsdelivr.net/npm/@sopkit/uuid@1.0.2/+esm";
</script>
```

| CDN | URL |
| :--- | :--- |
| jsDelivr (ESM bundle) | `https://cdn.jsdelivr.net/npm/@sopkit/uuid@1.0.2/+esm` |
| jsDelivr (file) | `https://cdn.jsdelivr.net/npm/@sopkit/uuid@1.0.2/dist/index.js` |
| unpkg | `https://unpkg.com/@sopkit/uuid@1.0.2/dist/index.js` |
| unpkg (module) | `https://unpkg.com/@sopkit/uuid@1.0.2/dist/index.js?module` |
| esm.sh | `https://esm.sh/@sopkit/uuid@1.0.2` |

## API Reference

| Export | Description |
| :--- | :--- |
| `v4(): string` | Cryptographically secure random UUID. |
| `v1(): string` | Timestamp-based UUID. |
| `validate(uuid: string): boolean` | Whether the string is a well-formed UUID. |
| `getVersion(uuid: string): number | null` | UUID version digit, or null if invalid. |

## License

SopKit Non-Commercial License — see [LICENSE](./LICENSE) (`SEE LICENSE IN LICENSE`).
Free for personal and non-commercial use; commercial use requires permission.

Part of [SopKit](https://sopkit.space/) — 977 free browser-based tools, no signup.
