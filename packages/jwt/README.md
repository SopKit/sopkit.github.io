# `@sopkit/jwt`

[![npm version](https://img.shields.io/npm/v/@sopkit/jwt.svg?style=flat-square&color=06b6d4)](https://www.npmjs.com/package/@sopkit/jwt)
[![npm downloads](https://img.shields.io/npm/dm/@sopkit/jwt.svg?style=flat-square&color=22c55e)](https://www.npmjs.com/package/@sopkit/jwt)
[![License: SopKit Non-Commercial](https://img.shields.io/badge/License-SopKit%20Non--Commercial-orange.svg?style=flat-square)](./LICENSE)
[![Zero Dependencies](https://img.shields.io/badge/dependencies-0-success.svg?style=flat-square)](https://sopkit.space/packages/jwt/)

Unicode-safe JSON Web Token (JWT) decoder and format validator — inspect header, payload, and signature client-side. Part of the [SopKit](https://sopkit.space/) utility ecosystem.

[Package docs](https://sopkit.space/packages/jwt/) · [Live tool](https://sopkit.space/jwt-decoder/)

## Features

- Decodes header/payload/signature without a server round-trip
- Format validation before decoding
- Zero dependencies, strictly typed, dual ESM + CJS

## Installation

```bash
npm install @sopkit/jwt
# or
pnpm add @sopkit/jwt
yarn add @sopkit/jwt
bun add @sopkit/jwt
```

## Usage

### ESM

```typescript
import { decode, verifyFormat } from "@sopkit/jwt";

verifyFormat(token);        // true for three-part base64url tokens
const { header, payload, signature } = decode(token);
// header: { alg: "HS256", typ: "JWT" }, payload: { sub: "...", exp: ... }
// Note: decoding does not verify the signature.
```

### CommonJS

```javascript
const { decode } = require("@sopkit/jwt");
```

### TypeScript

Types ship with the package (`dist/index.d.ts`) — no `@types/*` install needed:

```typescript
import { decode } from "@sopkit/jwt";
```

## CDN / Browser (no build step)

Use it directly in the browser as an ES module:

```html
<script type="module">
  import { decode } from "https://cdn.jsdelivr.net/npm/@sopkit/jwt@1.0.1/+esm";
</script>
```

| CDN | URL |
| :--- | :--- |
| jsDelivr (ESM bundle) | `https://cdn.jsdelivr.net/npm/@sopkit/jwt@1.0.1/+esm` |
| jsDelivr (file) | `https://cdn.jsdelivr.net/npm/@sopkit/jwt@1.0.1/dist/index.js` |
| unpkg | `https://unpkg.com/@sopkit/jwt@1.0.1/dist/index.js` |
| unpkg (module) | `https://unpkg.com/@sopkit/jwt@1.0.1/dist/index.js?module` |
| esm.sh | `https://esm.sh/@sopkit/jwt@1.0.1` |

## API Reference

| Export | Description |
| :--- | :--- |
| `decode(token: string): DecodedJWT` | `{ header, payload, signature }`. Does not verify the signature. |
| `verifyFormat(token: string): boolean` | Whether the token has a well-formed three-part JWT shape. |
| `DecodedJWT` | Exported TypeScript interface. |

## License

SopKit Non-Commercial License — see [LICENSE](./LICENSE) (`SEE LICENSE IN LICENSE`).
Free for personal and non-commercial use; commercial use requires permission.

Part of [SopKit](https://sopkit.space/) — 977 free browser-based tools, no signup.
