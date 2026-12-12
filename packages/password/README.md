# `@sopkit/password`

[![Playground](https://img.shields.io/badge/SopKit-Playground-blueviolet?style=for-the-badge&logo=javascript)](https://sopkit.space/password-generator/)
[![Security](https://img.shields.io/badge/Sandbox-100%25%20Client--Side-emerald?style=for-the-badge)](https://sopkit.space/password-generator/)
<a href="https://visitorbadge.io/status?path=https%3A%2F%2Fsopkit.space%2Fpassword-generator%2F"><img src="https://api.visitorbadge.io/api/combined?path=https%3A%2F%2Fsopkit.space%2Fpassword-generator%2F&countColor=%23263759&style=flat" /></a>

Premium, lightweight password generation and strength analysis library for Browser and Node.js. Part of the SopKit utility ecosystem.

## Online Interactive Tool
You can use the browser-based interactive version of this tool at [SopKit Password Generator](https://sopkit.space/password-generator/).

## Features
- Highly customizable password generator (custom length, character pool filters).
- Password strength analysis using Information Entropy (shannon entropy) thresholds.
- Security suggestions dynamically tailored to user inputs.
- Zero dependencies.
- ESM and CommonJS support.

## Installation
```bash
npm install @sopkit/password
```

## Quick Start

### ESM
```typescript
import { generate, analyze } from "@sopkit/password";

// Generate secure password
const pass = generate({ length: 16, uppercase: true, numbers: true, symbols: true });

// Strength Analysis
const analysis = analyze("P@ssw0rd123!");
console.log(`Entropy: ${analysis.entropy} bits`);
console.log(`Strength Score: ${analysis.score}/4 (${analysis.label})`);
console.log("Suggestions:", analysis.suggestions);
```

## License
MIT © [SopKit](https://sopkit.space/)


## License

SopKit Non-Commercial License — see [LICENSE](./LICENSE). Free for personal and non-commercial use; commercial use requires permission.

Part of [SopKit](https://sopkit.space/) — 977 free browser-based tools, no signup.
