# `@sopkit/date`

[![npm version](https://img.shields.io/npm/v/@sopkit/date.svg?style=flat-square&color=06b6d4)](https://www.npmjs.com/package/@sopkit/date)
[![npm downloads](https://img.shields.io/npm/dm/@sopkit/date.svg?style=flat-square&color=22c55e)](https://www.npmjs.com/package/@sopkit/date)
[![License: SopKit Non-Commercial](https://img.shields.io/badge/License-SopKit%20Non--Commercial-orange.svg?style=flat-square)](./LICENSE)
[![Zero Dependencies](https://img.shields.io/badge/dependencies-0-success.svg?style=flat-square)](https://sopkit.space/packages/date/)

Zero-dependency date arithmetic, deterministic formatting (no Intl locale surprises), relative time, and business-day helpers. Part of the [SopKit](https://sopkit.space/) utility ecosystem.

[Package docs](https://sopkit.space/packages/date/)

## Features

- Deterministic token formatting — identical output in every runtime/locale
- Business-day arithmetic that skips weekends
- Month/year addition with end-of-month clamping (Jan 31 + 1mo = Feb 28)

## Installation

```bash
npm install @sopkit/date
# or
pnpm add @sopkit/date
yarn add @sopkit/date
bun add @sopkit/date
```

## Usage

### ESM

```typescript
import { addDays, addBusinessDays, diffDays, formatDate, relativeTime } from "@sopkit/date";

formatDate(addDays("2026-01-31T12:00:00", 1), "DD MMM YYYY"); // "01 Feb 2026"
formatDate("2026-12-12T15:04:05", "dddd, hh:mm A");           // "Saturday, 03:04 PM"
diffDays("2026-12-01", "2026-12-12");                          // 11
formatDate(addBusinessDays("2026-12-11T12:00:00", 1));         // "2026-12-14" (skips weekend)
relativeTime("2026-12-12T11:55:00", { from: "2026-12-12T12:00:00" }); // "5 minutes ago"
```

### CommonJS

```javascript
const { addDays } = require("@sopkit/date");
```

### TypeScript

Types ship with the package (`dist/index.d.ts`) — no `@types/*` install needed:

```typescript
import { addDays } from "@sopkit/date";
```

## CDN / Browser (no build step)

Use it directly in the browser as an ES module:

```html
<script type="module">
  import { addDays } from "https://cdn.jsdelivr.net/npm/@sopkit/date@1.0.0/+esm";
</script>
```

| CDN | URL |
| :--- | :--- |
| jsDelivr (ESM bundle) | `https://cdn.jsdelivr.net/npm/@sopkit/date@1.0.0/+esm` |
| jsDelivr (file) | `https://cdn.jsdelivr.net/npm/@sopkit/date@1.0.0/dist/index.js` |
| unpkg | `https://unpkg.com/@sopkit/date@1.0.0/dist/index.js` |
| unpkg (module) | `https://unpkg.com/@sopkit/date@1.0.0/dist/index.js?module` |
| esm.sh | `https://esm.sh/@sopkit/date@1.0.0` |

## API Reference

| Export | Description |
| :--- | :--- |
| `toDate(input: DateInput): Date` | Converts Date/ISO string/epoch ms; throws on invalid input. |
| `addDays(input, days) / addMonths(input, months) / addYears(input, years)` | Calendar arithmetic returning new Dates; month/year ends clamp. |
| `diffDays(a, b): number` | Whole calendar days from `a` to `b` (time-of-day ignored). |
| `startOfDay(input) / isSameDay(a, b) / isWeekend(input)` | Day-boundary helpers (local time). |
| `addBusinessDays(input, days) / businessDaysBetween(a, b)` | Mon–Fri arithmetic, skipping weekends. |
| `formatDate(input, pattern?): string` | Token formatting: `YYYY YY MMMM MMM MM M DD D dddd ddd HH H hh h mm ss A a`, `[literals]` escaped. |
| `relativeTime(input, options?): string` | Fixed-English relative time: `5 minutes ago`, `in 3 days`. |
| `DateInput / RelativeTimeOptions` | Exported TypeScript types. |

## License

SopKit Non-Commercial License — see [LICENSE](./LICENSE) (`SEE LICENSE IN LICENSE`).
Free for personal and non-commercial use; commercial use requires permission.

Part of [SopKit](https://sopkit.space/) — 977 free browser-based tools, no signup.
