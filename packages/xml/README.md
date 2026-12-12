# `@sopkit/xml`

[![Playground](https://img.shields.io/badge/SopKit-Playground-blueviolet?style=for-the-badge&logo=javascript)](https://sopkit.space/xml-formatter/)
[![Security](https://img.shields.io/badge/Sandbox-100%25%20Client--Side-emerald?style=for-the-badge)](https://sopkit.space/xml-formatter/)
<a href="https://visitorbadge.io/status?path=https%3A%2F%2Fsopkit.space%2Fxml-formatter%2F"><img src="https://api.visitorbadge.io/api/combined?path=https%3A%2F%2Fsopkit.space%2Fxml-formatter%2F&countColor=%23263759&style=flat" /></a>

Premium, lightweight XML formatter, validator, and minifier for both Browser and Node.js. Part of the SopKit utility ecosystem.

## Online Interactive Tool
You can use the browser-based interactive version of this tool at [SopKit XML Formatter](https://sopkit.space/xml-formatter/).

## Features
- XML syntax validation with nested tag mismatch checking.
- Clean hierarchical formatting (custom space indents).
- XML minification (removes comments and whitespace).
- Cross-compatible with Browser and Node.js.
- Zero dependencies.
- ESM and CommonJS support.

## Installation
```bash
npm install @sopkit/xml
```

## Quick Start

### ESM
```typescript
import { validate, format, minify } from "@sopkit/xml";

const rawXml = "<store><book id='1'><title>The Hobbit</title></book></store>";

// Validation
const res = validate(rawXml);
if (res.valid) {
  console.log("Valid XML!");
} else {
  console.log("Invalid:", res.error);
}

// Formatting
const pretty = format(rawXml, 4);

// Minification
const mini = minify(pretty);
```

### CommonJS
```javascript
const { format } = require("@sopkit/xml");

const pretty = format("<root><child>text</child></root>");
```

## License
MIT © [SopKit](https://sopkit.space/)


## License

SopKit Non-Commercial License — see [LICENSE](./LICENSE). Free for personal and non-commercial use; commercial use requires permission.

Part of [SopKit](https://sopkit.space/) — 977 free browser-based tools, no signup.
