# `@sopkit/hash`

[![npm version](https://img.shields.io/npm/v/@sopkit/hash.svg?style=flat-square&color=06b6d4)](https://www.npmjs.com/package/@sopkit/hash)
[![npm downloads](https://img.shields.io/npm/dm/@sopkit/hash.svg?style=flat-square&color=22c55e)](https://www.npmjs.com/package/@sopkit/hash)
[![License: SopKit Non-Commercial](https://img.shields.io/badge/License-SopKit%20Non--Commercial-orange.svg?style=flat-square)](./LICENSE)
[![Zero Dependencies](https://img.shields.io/badge/dependencies-0-success.svg?style=flat-square)](https://sopkit.space/packages/hash/)

Cryptographic hashing suite (SHA-256, SHA-512, SHA-1, MD5, HMAC-SHA256) with timing-safe comparison. Part of the [SopKit](https://sopkit.space/) utility ecosystem.

[Package docs](https://sopkit.space/packages/hash/) · [Live tool](https://sopkit.space/hash-generator/)

## Features

- SHA-256/512/1 and HMAC via Web Crypto; synchronous MD5
- Timing-safe hash comparison helper
- Zero dependencies, strictly typed, dual ESM + CJS

## Installation

```bash
npm install @sopkit/hash
# or
pnpm add @sopkit/hash
yarn add @sopkit/hash
bun add @sopkit/hash
```

## Usage

### ESM

```typescript
import { sha256, md5, hmacSha256, compareHash } from "@sopkit/hash";

await sha256("secret-token");            // hex digest
md5("secret-token");                     // hex digest (sync)
await hmacSha256("key", "message");      // hex digest
compareHash(digestA, digestB);           // timing-safe equality
```

### CommonJS

```javascript
const { sha256 } = require("@sopkit/hash");
```

### TypeScript

Types ship with the package (`dist/index.d.ts`) — no `@types/*` install needed:

```typescript
import { sha256 } from "@sopkit/hash";
```

## CDN / Browser (no build step)

Use it directly in the browser as an ES module:

```html
<script type="module">
  import { sha256 } from "https://cdn.jsdelivr.net/npm/@sopkit/hash@1.0.1/+esm";
</script>
```

| CDN | URL |
| :--- | :--- |
| jsDelivr (ESM bundle) | `https://cdn.jsdelivr.net/npm/@sopkit/hash@1.0.1/+esm` |
| jsDelivr (file) | `https://cdn.jsdelivr.net/npm/@sopkit/hash@1.0.1/dist/index.js` |
| unpkg | `https://unpkg.com/@sopkit/hash@1.0.1/dist/index.js` |
| unpkg (module) | `https://unpkg.com/@sopkit/hash@1.0.1/dist/index.js?module` |
| esm.sh | `https://esm.sh/@sopkit/hash@1.0.1` |

## API Reference

| Export | Description |
| :--- | :--- |
| `sha256(data: string | Uint8Array): Promise<string>` | SHA-256 hex digest (Web Crypto). |
| `sha512(data: string | Uint8Array): Promise<string>` | SHA-512 hex digest. |
| `sha1(data: string | Uint8Array): Promise<string>` | SHA-1 hex digest (legacy checksums only). |
| `hmacSha256(key, message): Promise<string>` | HMAC-SHA256 hex digest. |
| `md5(data: string): string` | Synchronous MD5 hex digest (legacy checksums only). |
| `compareHash(a: string, b: string): boolean` | Constant-time string comparison. |
| `bufferToHex(buffer: Uint8Array): string / hexToBuffer(hex: string): Uint8Array` | Hex conversion helpers. |

## License

SopKit Non-Commercial License — see [LICENSE](./LICENSE) (`SEE LICENSE IN LICENSE`).
Free for personal and non-commercial use; commercial use requires permission.

Part of [SopKit](https://sopkit.space/) — 977 free browser-based tools, no signup.
