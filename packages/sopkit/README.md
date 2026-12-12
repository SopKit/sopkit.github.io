# `@sopkit/sopkit`

> ⚡ **Official SopKit Developer Toolkit & Terminal Suite** — 17+ high-performance offline developer tools directly in your terminal.

[![npm version](https://img.shields.io/npm/v/@sopkit/sopkit.svg?style=flat-square&color=38bdf8)](https://www.npmjs.com/package/@sopkit/sopkit)
[![npm downloads](https://img.shields.io/npm/dm/@sopkit/sopkit.svg?style=flat-square&color=22c55e)](https://www.npmjs.com/package/@sopkit/sopkit)
<a href="https://visitorbadge.io/status?path=https%3A%2F%2Fwww.npmjs.com%2Fpackage%2F%40sopkit%2Fsopkit"><img src="https://api.visitorbadge.io/api/combined?path=https%3A%2F%2Fwww.npmjs.com%2Fpackage%2F%40sopkit%2Fsopkit&countColor=%23263759&style=flat" /></a>
[![License: SopKit Non-Commercial](https://img.shields.io/badge/License-SopKit%20Non--Commercial-orange.svg?style=flat-square)](./LICENSE)
[![Zero Dependencies](https://img.shields.io/badge/dependencies-0-success.svg?style=flat-square)](https://sopkit.space/packages/sopkit/)

Run 17+ essential developer tools in your terminal without internet, zero tracking, and instant execution.

---

## ⚡ Instant Usage (No Installation Required)

```bash
npx @sopkit/sopkit
# or: pnpm dlx @sopkit/sopkit / yarn dlx @sopkit/sopkit / bunx @sopkit/sopkit
```

Or install globally:

```bash
npm install -g @sopkit/sopkit
# or: pnpm add -g @sopkit/sopkit / yarn global add @sopkit/sopkit / bun add -g @sopkit/sopkit
```

Then run anywhere:

```bash
sopkit
```

---

## 🛠️ CLI Direct Command Usage

```bash
# 🆔 UUIDs
sopkit uuid v4 3                          # Generates 3 random UUID v4s
sopkit uuid v1                            # Generates timestamp-based UUID v1

# 🕒 Timestamp & Epoch
sopkit timestamp now                      # Current Unix epoch in seconds and milliseconds
sopkit timestamp 1789680000               # Converts epoch timestamp to human date
sopkit timestamp "2026-09-18T10:00:00Z"   # Converts ISO 8601 date to epoch

# 🔤 Text Case Converter
sopkit case "hello world sopkit"          # camelCase, PascalCase, snake_case, kebab-case, CONSTANT_CASE

# 📝 Lorem Ipsum Generator
sopkit lorem 15 words                     # Generates 15 words of placeholder text
sopkit lorem 3 paragraphs                 # Generates 3 paragraphs

# 🌐 URL Inspector & Encoder
sopkit url "https://sopkit.space/tools?cat=image&page=1#top" # Inspects URL components & query parameters
sopkit url encode "hello world & foo=bar" # URL encodes string
sopkit url decode "hello%20world"         # URL decodes string

# 💾 Data Size & Byte Converter
sopkit bytes 10485760                     # Converts bytes to binary (MiB) and decimal (MB)
sopkit bytes 2.5GB                        # Parses human string to bytes

# 📡 HTTP Status Code Reference
sopkit http 429                           # Detailed lookup for HTTP 429 Too Many Requests
sopkit http 502                           # Detailed lookup for HTTP 502 Bad Gateway

# 🔣 HTML Entity Escape
sopkit html escape "<h1>SopKit & AI</h1>" # Escapes HTML entities
sopkit html unescape "&lt;h1&gt;"         # Unescapes HTML entities

# 📦 Base64
sopkit base64 encode "Hello SopKit"       # SGVsbG8gU29wS2l0
sopkit base64 decode "SGVsbG8gU29wS2l0"   # Hello SopKit

# 🔑 Cryptographic Hashes
sopkit hash sha256 "password123"          # Generates SHA-256 hash
sopkit hash sha512 "secure token"         # Generates SHA-512 hash
sopkit hash md5 "file content"            # Generates MD5 hash

# 🔗 URL Slugify
sopkit slug "Top 10 Free Image Tools"     # top-10-free-image-tools

# 🔒 Password Generator
sopkit password 24                        # Generates secure 24-character password

# 🎨 Color Converter
sopkit color "#38bdf8"                    # Converts to RGB, HSL with visual terminal swatch

# ✅ Format Validator
sopkit validator email "dev@sopkit.space" # Returns VALID or INVALID
sopkit validator url "https://sopkit.space"
sopkit validator ip "192.168.1.1"
```

---

## 🌐 Web Utilities

Looking for graphical browser-based tools? Visit [sopkit.space](https://sopkit.space) for 977 free online utilities.

## CDN

Not applicable — `@sopkit/sopkit` is a terminal application, not a browser library.
Run it with `npx @sopkit/sopkit` (or `pnpm dlx` / `yarn dlx` / `bunx`), or install it
globally as shown above. For browser/CDN use, pick the individual libraries
(`@sopkit/base64`, `@sopkit/csv`, …) — see [sopkit.space/packages](https://sopkit.space/packages/).

## License

SopKit Non-Commercial License — see [LICENSE](./LICENSE) (`SEE LICENSE IN LICENSE`).
Free for personal and non-commercial use; commercial use requires permission.

Part of [SopKit](https://sopkit.space/) — 977 free browser-based tools, no signup.
