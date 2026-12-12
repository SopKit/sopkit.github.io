# `@sopkit/validator`

[![npm version](https://img.shields.io/npm/v/@sopkit/validator.svg?style=flat-square&color=06b6d4)](https://www.npmjs.com/package/@sopkit/validator)
[![npm downloads](https://img.shields.io/npm/dm/@sopkit/validator.svg?style=flat-square&color=22c55e)](https://www.npmjs.com/package/@sopkit/validator)
[![License: SopKit Non-Commercial](https://img.shields.io/badge/License-SopKit%20Non--Commercial-orange.svg?style=flat-square)](./LICENSE)
[![Zero Dependencies](https://img.shields.io/badge/dependencies-0-success.svg?style=flat-square)](https://sopkit.space/packages/validator/)

Strict, zero-dependency validation for emails, URLs, domains, IP addresses, MAC addresses, and credit cards. Part of the [SopKit](https://sopkit.space/) utility ecosystem.

[Package docs](https://sopkit.space/packages/validator/) · [Live tool](https://sopkit.space/email-validator/)

## Features

- Email, URL, domain, IP, MAC, and credit-card checks
- Boolean API — no exceptions on bad input
- Zero dependencies, strictly typed, dual ESM + CJS

## Installation

```bash
npm install @sopkit/validator
# or
pnpm add @sopkit/validator
yarn add @sopkit/validator
bun add @sopkit/validator
```

## Usage

### ESM

```typescript
import { isEmail, isUrl, isIp, isCreditCard } from "@sopkit/validator";

isEmail("dev@sopkit.space");   // true
isUrl("https://sopkit.space"); // true
isIp("192.168.1.1");           // true
isCreditCard("4242 4242 4242 4242"); // true (Luhn-checked)
```

### CommonJS

```javascript
const { isEmail } = require("@sopkit/validator");
```

### TypeScript

Types ship with the package (`dist/index.d.ts`) — no `@types/*` install needed:

```typescript
import { isEmail } from "@sopkit/validator";
```

## CDN / Browser (no build step)

Use it directly in the browser as an ES module:

```html
<script type="module">
  import { isEmail } from "https://cdn.jsdelivr.net/npm/@sopkit/validator@1.0.2/+esm";
</script>
```

| CDN | URL |
| :--- | :--- |
| jsDelivr (ESM bundle) | `https://cdn.jsdelivr.net/npm/@sopkit/validator@1.0.2/+esm` |
| jsDelivr (file) | `https://cdn.jsdelivr.net/npm/@sopkit/validator@1.0.2/dist/index.js` |
| unpkg | `https://unpkg.com/@sopkit/validator@1.0.2/dist/index.js` |
| unpkg (module) | `https://unpkg.com/@sopkit/validator@1.0.2/dist/index.js?module` |
| esm.sh | `https://esm.sh/@sopkit/validator@1.0.2` |

## API Reference

| Export | Description |
| :--- | :--- |
| `isEmail(email: string): boolean` | Email address validation. |
| `isUrl(url: string): boolean` | Absolute URL validation. |
| `isDomain(domain: string): boolean` | Domain name validation. |
| `isIp(ip: string): boolean` | IPv4/IPv6 address validation. |
| `isMacAddress(mac: string): boolean` | MAC address validation. |
| `isCreditCard(cardNumber: string): boolean` | Card number validation (Luhn). |

## License

SopKit Non-Commercial License — see [LICENSE](./LICENSE) (`SEE LICENSE IN LICENSE`).
Free for personal and non-commercial use; commercial use requires permission.

Part of [SopKit](https://sopkit.space/) — 977 free browser-based tools, no signup.
