# `@sopkit/uuid`

[![Playground](https://img.shields.io/badge/SopKit-Playground-blueviolet?style=for-the-badge&logo=javascript)](https://sopkit.space/uuid-generator/)
[![Security](https://img.shields.io/badge/Sandbox-100%25%20Client--Side-emerald?style=for-the-badge)](https://sopkit.space/uuid-generator/)
<a href="https://visitorbadge.io/status?path=https%3A%2F%2Fsopkit.space%2Fuuid-generator%2F"><img src="https://api.visitorbadge.io/api/combined?path=https%3A%2F%2Fsopkit.space%2Fuuid-generator%2F&countColor=%23263759&style=flat" /></a>

Premium, lightweight UUID v4 and v1 generator and validator for Browser and Node.js. Part of the SopKit utility ecosystem.

## Online Interactive Tool
You can use the browser-based interactive version of this tool at [SopKit UUID Generator](https://sopkit.space/uuid-generator/).

## Features
- Cryptographically secure UUID v4 generation using Web Crypto API.
- Fully compatible UUID v1 generation.
- Highly optimized UUID validation.
- UUID version detection.
- Zero dependencies.
- ESM and CommonJS support.

## Installation
```bash
npm install @sopkit/uuid
```

## Quick Start

### ESM
```typescript
import { v4, v1, validate, getVersion } from "@sopkit/uuid";

// Generate UUID v4
const uuid4 = v4(); // "f81d4fae-7dec-11d0-a765-00a0c91e6bf6"

// Generate UUID v1
const uuid1 = v1();

// Validate
validate(uuid4); // true
validate("not-a-uuid"); // false

// Get version
getVersion(uuid4); // 4
getVersion(uuid1); // 1
```

### CommonJS
```javascript
const { v4, validate } = require("@sopkit/uuid");

const id = v4();
console.log(validate(id)); // true
```

## License
MIT © [SopKit](https://sopkit.space/)


## License

SopKit Non-Commercial License — see [LICENSE](./LICENSE). Free for personal and non-commercial use; commercial use requires permission.

Part of [SopKit](https://sopkit.space/) — 977 free browser-based tools, no signup.
