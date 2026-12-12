# `@sopkit/validator`

[![Playground](https://img.shields.io/badge/SopKit-Playground-blueviolet?style=for-the-badge&logo=javascript)](https://sopkit.space/seotoolkit/)
[![Security](https://img.shields.io/badge/Sandbox-100%25%20Client--Side-emerald?style=for-the-badge)](https://sopkit.space/seotoolkit/)
<a href="https://visitorbadge.io/status?path=https%3A%2F%2Fsopkit.space%2Fseotoolkit%2F"><img src="https://api.visitorbadge.io/api/combined?path=https%3A%2F%2Fsopkit.space%2Fseotoolkit%2F&countColor=%23263759&style=flat" /></a>

Premium, ultra-fast validation library for email, URLs, domains, IP addresses, credit cards, and MAC addresses. Part of the SopKit utility ecosystem.

## Online Interactive Tool
You can use the browser-based interactive version of this tool at [SopKit SEO Toolkit](https://sopkit.space/seotoolkit/).

## Features
- Full RFC compliant Email validation
- Standard URL parsing checks
- Strict Domain name validation
- IPv4 & IPv6 format validation
- MAC address checks
- Luhn Algorithm for Credit Card validation
- Zero dependencies
- ESM and CommonJS support

## Installation
```bash
npm install @sopkit/validator
```

## Quick Start

### ESM
```typescript
import { isEmail, isUrl, isDomain, isIp, isMacAddress, isCreditCard } from "@sopkit/validator";

isEmail("shaswatraj3@gmail.com"); // true
isUrl("https://sopkit.space"); // true
isDomain("sopkit.space"); // true
isIp("192.168.1.1"); // true
isMacAddress("00:1A:2B:3C:4D:5E"); // true
isCreditCard("49927398716"); // true (or false based on Luhn check)
```

## License
MIT © [SopKit](https://sopkit.space/)


## License

SopKit Non-Commercial License — see [LICENSE](./LICENSE). Free for personal and non-commercial use; commercial use requires permission.

Part of [SopKit](https://sopkit.space/) — 977 free browser-based tools, no signup.
