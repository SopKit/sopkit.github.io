# SopKit NPM Ecosystem

SopKit exposes its core utility logic as independent, reusable, and lightweight NPM packages under the `@sopkit` scope — 18 packages in total.

Developers can use the same clean, zero-dependency code that powers the SopKit website inside their own Node.js, Web, or command-line projects. Every library ships dual ESM + CommonJS builds with strict TypeScript declarations, `sideEffects: false` for tree-shaking, and works directly from a CDN with no build step.

All packages are licensed under the **SopKit Non-Commercial License** (`SEE LICENSE IN LICENSE` in each package) — free for personal and non-commercial use; commercial use requires permission.

---

## Terminal CLIs

### `@sopkit/cli` (v1.2.1)
Interactive mouse-and-keyboard terminal application and scriptable CLI for SopKit utilities.

```bash
npx @sopkit/cli          # instant run, no install
npm install -g @sopkit/cli
sopkit                   # after global install
```

### `@sopkit/sopkit` (v1.0.3)
Official SopKit developer toolkit & interactive CLI — offline developer tools in your terminal.

```bash
npx @sopkit/sopkit
npm install -g @sopkit/sopkit
```

The CLIs are terminal applications, so CDN/browser usage does not apply to them; use `npx`/`pnpm dlx`/`yarn dlx`/`bunx` or a global install.

---

## Libraries

| Package | Version | Purpose | Installation | Docs | CDN |
|---------|---------|---------|--------------|------|-----|
| **`@sopkit/base64`** | 1.0.2 | Unicode & URL-safe Base64 encoder/decoder with zero dependencies. | `npm install @sopkit/base64` | [docs](https://sopkit.space/packages/base64/) | [jsDelivr](https://cdn.jsdelivr.net/npm/@sopkit/base64@1.0.2/+esm) · [unpkg](https://unpkg.com/@sopkit/base64@1.0.2/dist/index.js) · [esm.sh](https://esm.sh/@sopkit/base64@1.0.2) |
| **`@sopkit/uuid`** | 1.0.2 | Cryptographically secure UUID v4 & v1 generator. | `npm install @sopkit/uuid` | [docs](https://sopkit.space/packages/uuid/) | [jsDelivr](https://cdn.jsdelivr.net/npm/@sopkit/uuid@1.0.2/+esm) · [unpkg](https://unpkg.com/@sopkit/uuid@1.0.2/dist/index.js) · [esm.sh](https://esm.sh/@sopkit/uuid@1.0.2) |
| **`@sopkit/slug`** | 1.0.2 | Multilingual, accent-normalized URL slug generator. | `npm install @sopkit/slug` | [docs](https://sopkit.space/packages/slug/) | [jsDelivr](https://cdn.jsdelivr.net/npm/@sopkit/slug@1.0.2/+esm) · [unpkg](https://unpkg.com/@sopkit/slug@1.0.2/dist/index.js) · [esm.sh](https://esm.sh/@sopkit/slug@1.0.2) |
| **`@sopkit/json`** | 1.0.2 | Blazing-fast JSON validator, formatter, and minifier. | `npm install @sopkit/json` | [docs](https://sopkit.space/packages/json/) | [jsDelivr](https://cdn.jsdelivr.net/npm/@sopkit/json@1.0.2/+esm) · [unpkg](https://unpkg.com/@sopkit/json@1.0.2/dist/index.js) · [esm.sh](https://esm.sh/@sopkit/json@1.0.2) |
| **`@sopkit/color`** | 1.0.2 | Complete HEX, RGB, and HSL colorspace converter. | `npm install @sopkit/color` | [docs](https://sopkit.space/packages/color/) | [jsDelivr](https://cdn.jsdelivr.net/npm/@sopkit/color@1.0.2/+esm) · [unpkg](https://unpkg.com/@sopkit/color@1.0.2/dist/index.js) · [esm.sh](https://esm.sh/@sopkit/color@1.0.2) |
| **`@sopkit/validator`** | 1.0.2 | Lightweight email, URL, IP, credit card, and MAC address validation. | `npm install @sopkit/validator` | [docs](https://sopkit.space/packages/validator/) | [jsDelivr](https://cdn.jsdelivr.net/npm/@sopkit/validator@1.0.2/+esm) · [unpkg](https://unpkg.com/@sopkit/validator@1.0.2/dist/index.js) · [esm.sh](https://esm.sh/@sopkit/validator@1.0.2) |
| **`@sopkit/password`** | 1.0.2 | Secure password generator and Shannon entropy analyzer. | `npm install @sopkit/password` | [docs](https://sopkit.space/packages/password/) | [jsDelivr](https://cdn.jsdelivr.net/npm/@sopkit/password@1.0.2/+esm) · [unpkg](https://unpkg.com/@sopkit/password@1.0.2/dist/index.js) · [esm.sh](https://esm.sh/@sopkit/password@1.0.2) |
| **`@sopkit/xml`** | 1.0.1 | XML syntax validator, tree formatter, and minifier. | `npm install @sopkit/xml` | [docs](https://sopkit.space/packages/xml/) | [jsDelivr](https://cdn.jsdelivr.net/npm/@sopkit/xml@1.0.1/+esm) · [unpkg](https://unpkg.com/@sopkit/xml@1.0.1/dist/index.js) · [esm.sh](https://esm.sh/@sopkit/xml@1.0.1) |
| **`@sopkit/jwt`** | 1.0.1 | Lightweight, zero-dependency JWT inspector and token decoder. | `npm install @sopkit/jwt` | [docs](https://sopkit.space/packages/jwt/) | [jsDelivr](https://cdn.jsdelivr.net/npm/@sopkit/jwt@1.0.1/+esm) · [unpkg](https://unpkg.com/@sopkit/jwt@1.0.1/dist/index.js) · [esm.sh](https://esm.sh/@sopkit/jwt@1.0.1) |
| **`@sopkit/hash`** | 1.0.1 | High-performance SHA-256, SHA-512, MD5, and HMAC suite. | `npm install @sopkit/hash` | [docs](https://sopkit.space/packages/hash/) | [jsDelivr](https://cdn.jsdelivr.net/npm/@sopkit/hash@1.0.1/+esm) · [unpkg](https://unpkg.com/@sopkit/hash@1.0.1/dist/index.js) · [esm.sh](https://esm.sh/@sopkit/hash@1.0.1) |
| **`@sopkit/player`** | 1.0.1 | Zero-dependency HTML5 video player engine with custom controls and PiP. | `npm install @sopkit/player` | [docs](https://sopkit.space/packages/player/) | [jsDelivr](https://cdn.jsdelivr.net/npm/@sopkit/player@1.0.1/+esm) · [unpkg](https://unpkg.com/@sopkit/player@1.0.1/dist/index.js) · [esm.sh](https://esm.sh/@sopkit/player@1.0.1) |
| **`@sopkit/csv`** | 1.0.0 | RFC 4180 CSV parser/stringifier with headers and delimiter detection. | `npm install @sopkit/csv` | [docs](https://sopkit.space/packages/csv/) | [jsDelivr](https://cdn.jsdelivr.net/npm/@sopkit/csv@1.0.0/+esm) · [unpkg](https://unpkg.com/@sopkit/csv@1.0.0/dist/index.js) · [esm.sh](https://esm.sh/@sopkit/csv@1.0.0) |
| **`@sopkit/date`** | 1.0.0 | Date arithmetic, deterministic formatting, relative time, business days. | `npm install @sopkit/date` | [docs](https://sopkit.space/packages/date/) | [jsDelivr](https://cdn.jsdelivr.net/npm/@sopkit/date@1.0.0/+esm) · [unpkg](https://unpkg.com/@sopkit/date@1.0.0/dist/index.js) · [esm.sh](https://esm.sh/@sopkit/date@1.0.0) |
| **`@sopkit/number`** | 1.0.0 | Indian (lakh/crore) & international number formatting, bytes, ordinals. | `npm install @sopkit/number` | [docs](https://sopkit.space/packages/number/) | [jsDelivr](https://cdn.jsdelivr.net/npm/@sopkit/number@1.0.0/+esm) · [unpkg](https://unpkg.com/@sopkit/number@1.0.0/dist/index.js) · [esm.sh](https://esm.sh/@sopkit/number@1.0.0) |
| **`@sopkit/text`** | 1.0.0 | Case conversions, truncation, word count, reading time, HTML stripping. | `npm install @sopkit/text` | [docs](https://sopkit.space/packages/text/) | [jsDelivr](https://cdn.jsdelivr.net/npm/@sopkit/text@1.0.0/+esm) · [unpkg](https://unpkg.com/@sopkit/text@1.0.0/dist/index.js) · [esm.sh](https://esm.sh/@sopkit/text@1.0.0) |
| **`@sopkit/url`** | 1.0.0 | Query-string parse/build, parameter rewriting, URL normalisation. | `npm install @sopkit/url` | [docs](https://sopkit.space/packages/url/) | [jsDelivr](https://cdn.jsdelivr.net/npm/@sopkit/url@1.0.0/+esm) · [unpkg](https://unpkg.com/@sopkit/url@1.0.0/dist/index.js) · [esm.sh](https://esm.sh/@sopkit/url@1.0.0) |

Install with any package manager — `npm install`, `pnpm add`, `yarn add`, or `bun add` — e.g. `pnpm add @sopkit/csv`.

---

## CDN Usage (no build step)

Every library can be imported straight in the browser as an ES module:

```html
<script type="module">
  import { parse } from "https://cdn.jsdelivr.net/npm/@sopkit/csv@1.0.0/+esm";
  console.log(parse("a,b\n1,2"));
</script>
```

URL patterns (replace `<pkg>` and `<version>`):

| CDN | Pattern |
|-----|---------|
| jsDelivr (ESM bundle) | `https://cdn.jsdelivr.net/npm/@sopkit/<pkg>@<version>/+esm` |
| jsDelivr (file) | `https://cdn.jsdelivr.net/npm/@sopkit/<pkg>@<version>/dist/index.js` |
| unpkg | `https://unpkg.com/@sopkit/<pkg>@<version>/dist/index.js` |
| unpkg (module) | `https://unpkg.com/@sopkit/<pkg>@<version>/dist/index.js?module` |
| esm.sh | `https://esm.sh/@sopkit/<pkg>@<version>` |

Each package's `package.json` also declares `unpkg` and `jsdelivr` fields pointing at `dist/index.js`, so bare CDN URLs resolve to the ESM build.

---

## Local Development & Compilation

Build and test every package (requires `tsup` on PATH, e.g. `npm i -g tsup` or a local install):

```bash
node scripts/test-packages.js
```

Or build one package:

```bash
cd packages/csv && npm run build && node --test test/
```

Each library compiles to both CommonJS (`.cjs`) and ES Modules (`.js`) with declaration types (`.d.ts`). `@sopkit/sopkit` bundles `packages/cli/src`, so it is covered by the `cli` build/test entry.
