<div align="center">

# 🛠️ SopKit — Free Online Tools & Local-First Utility Engine

### **991 Browser-Based Tools for Developers, Creators, Students & Teams — No Signup**

<p align="center">
  <a href="https://github.com/SopKit/sopkit.github.io/stargazers"><img src="https://img.shields.io/github/stars/SopKit/sopkit.github.io?style=for-the-badge&color=ffd700" alt="GitHub stars" /></a>
  <a href="https://github.com/SopKit/sopkit.github.io/blob/main/LICENSE"><img src="https://img.shields.io/badge/License-SopKit%20Non--Commercial-orange?style=for-the-badge" alt="License" /></a>
  <a href="https://sopkit.space"><img src="https://img.shields.io/badge/Tools-640%2B%20Live-38bdf8?style=for-the-badge" alt="991 Tools" /></a>
  <a href="https://sopkit.space/sitemap.xml"><img src="https://img.shields.io/badge/Sitemap-991%20Tools-22c55e?style=for-the-badge" alt="Tool Count" /></a>
  <a href="https://nextjs.org/"><img src="https://img.shields.io/badge/Next.js-16%20(App%20Router)-black?style=for-the-badge&logo=next.js" alt="Next.js 16" /></a>
  <a href="https://bun.sh/"><img src="https://img.shields.io/badge/Bun-Fast%20Runtime-FBF0DF?style=for-the-badge&logo=bun&logoColor=black" alt="Bun Runtime" /></a>
  <a href="https://tailwindcss.com/"><img src="https://img.shields.io/badge/Tailwind%20CSS-v4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white" alt="Tailwind CSS v4" /></a>
  <a href="https://dash.cloudflare.com/?to=/:account/pages/new"><img src="https://img.shields.io/badge/Deploy-Cloudflare%20Pages-F38020?style=for-the-badge&logo=cloudflare&logoColor=white" alt="Cloudflare Pages" /></a>
</p>

<p align="center">
  <a href="https://sopkit.space"><strong>Explore Platform</strong></a> •
  <a href="https://sopkit.space/online-tools"><strong>All 991 Tools</strong></a> •
  <a href="#-sopkit-cli"><strong>Terminal CLI</strong></a> •
  <a href="#-sopkit-npm-ecosystem"><strong>NPM Packages</strong></a> •
  <a href="#-embed-any-tool-on-your-site"><strong>Embed Widgets</strong></a> •
  <a href="#️-architecture"><strong>Architecture</strong></a> •
  <a href="https://sopkit.space/llms.txt"><strong>LLMs.txt</strong></a>
</p>

<a href="https://visitorbadge.io/status?path=https%3A%2F%2Fsopkit.space%2F"><img src="https://api.visitorbadge.io/api/combined?path=https%3A%2F%2Fsopkit.space%2F&countColor=%23263759&style=flat" alt="Visitor Count" /></a>

<br />

<a href="https://sopkit.space">
  <img src="https://sopkit.space/og-image.jpg" alt="SopKit - Free Online Tools Platform" width="850" style="border-radius: 12px; box-shadow: 0 16px 36px rgba(0,0,0,0.18);" />
</a>

<br />

**[sopkit.space](https://sopkit.space)** is a high-performance, public-source platform hosting **991 free browser-based tools**. From image compression, PDF manipulation, and video conversions to developer utilities, SEO analyzers, and student calculators — most tools run directly on your device via modern web standards (WebAssembly, Web Crypto, Canvas API, PDF-lib) with **local-first processing for most tools** to external servers.

</div>

---

## 🌟 Why SopKit?

| Feature | Description |
| :--- | :--- |
| 🔒 **Privacy-First, Local-First** | Files, passwords, and sensitive documents are processed locally inside your browser sandbox. Most tools process files on-device; tools that use a network service say so on the page. |
| ⚡ **Zero-Latency Execution** | Powered by WebAssembly and local JavaScript engines for instantaneous results without upload/download lag. |
| 🚫 **No Signup & No Friction** | Unlimited access forever without credit cards, captchas, paywalls, or accounts. |
| 🧩 **Embeddable Everywhere** | Any tool can be embedded into third-party blogs or platforms as a responsive, sandboxed iframe widget. |
| 💻 **Interactive CLI Utility** | Access your favorite developer utilities right from your terminal with `@sopkit/cli`. |
| 📦 **Modular NPM Libraries** | Zero-dependency, tree-shakeable TypeScript utility libraries published across the `@sopkit` scope. |
| 🤖 **AEO & LLM Discoverable** | Fully structured with Schema.org JSON-LD, automated sitemaps, and optimized `/llms.txt` indices. |

---

## 💻 SopKit CLI

The **`@sopkit/cli`** provides instant access to developer utilities directly in your terminal. It features both a **visual interactive dashboard** and **direct one-liner commands** with full UNIX pipe support.

<div align="center">
  <img src="packages/cli/assets/demo.gif" alt="SopKit CLI Interactive Terminal Demo" width="760" style="border-radius: 8px; box-shadow: 0 20px 40px rgba(0,0,0,0.4);" />
</div>

### 1. Instant Run (Zero Installation via `npx`)
```bash
# Launch interactive terminal UI:
npx @sopkit/cli

# Direct one-liner commands:
npx @sopkit/cli uuid v4 3
npx @sopkit/cli base64 encode "SopKit"
npx @sopkit/cli hash sha256 "secret-token"
npx @sopkit/cli slug "Top 10 Online Tools for Developers"
npx @sopkit/cli color "#38bdf8"
npx @sopkit/cli password 32
```

### 2. Global Installation
```bash
# Install globally to your system:
npm install -g @sopkit/cli

# Now execute 'sopkit' anywhere:
sopkit uuid v4 5
sopkit base64 encode "Hello World"
sopkit hash sha512 "payload"
sopkit validator email "dev@sopkit.space"
```

### 3. CLI Command Reference

| Command | Action | Example |
| :--- | :--- | :--- |
| `sopkit` | Interactive menu selector | `sopkit` |
| `sopkit uuid [v4\|v1] [count]` | Generate random or timestamp UUIDs | `sopkit uuid v4 5` |
| `sopkit base64 <encode\|decode> <str>` | Standard & URL-safe Base64 codec | `sopkit base64 encode "SopKit"` |
| `sopkit hash <sha256\|sha512\|md5> <str>` | Cryptographic hash generation | `sopkit hash sha256 "payload"` |
| `sopkit slug <text>` | Accent-normalized, SEO URL slug maker | `sopkit slug "Free Online Tools"` |
| `sopkit color <hex>` | HEX to RGB / HSL conversion | `sopkit color "#38bdf8"` |
| `sopkit password [length]` | Entropy-based cryptographic password generator | `sopkit password 24` |
| `sopkit validator <email\|url\|ip> <val>` | RFC data format verification | `sopkit validator email "test@sopkit.space"` |

---

## 📦 SopKit NPM Ecosystem

SopKit's core algorithms are published as standalone, zero-dependency, strictly-typed npm packages under the `@sopkit` scope:

| Package | Install Command | Functionality | CDN |
| :--- | :--- | :--- | :--- |
| **[`@sopkit/cli`](https://www.npmjs.com/package/@sopkit/cli)** | `npm i -g @sopkit/cli` | Interactive prompt-driven CLI & terminal utility suite. | — (terminal app; use `npx`) |
| **[`@sopkit/sopkit`](https://www.npmjs.com/package/@sopkit/sopkit)** | `npm i -g @sopkit/sopkit` | Official SopKit developer toolkit & interactive terminal CLI. | — (terminal app; use `npx`) |
| **[`@sopkit/base64`](https://www.npmjs.com/package/@sopkit/base64)** | `npm i @sopkit/base64` | Unicode & URL-safe Base64 encoder/decoder with zero dependencies. | [jsDelivr](https://cdn.jsdelivr.net/npm/@sopkit/base64@1.0.2/+esm) · [unpkg](https://unpkg.com/@sopkit/base64@1.0.2/dist/index.js) · [esm.sh](https://esm.sh/@sopkit/base64@1.0.2) |
| **[`@sopkit/uuid`](https://www.npmjs.com/package/@sopkit/uuid)** | `npm i @sopkit/uuid` | Cryptographically secure UUID v4 & v1 generator. | [jsDelivr](https://cdn.jsdelivr.net/npm/@sopkit/uuid@1.0.2/+esm) · [unpkg](https://unpkg.com/@sopkit/uuid@1.0.2/dist/index.js) · [esm.sh](https://esm.sh/@sopkit/uuid@1.0.2) |
| **[`@sopkit/slug`](https://www.npmjs.com/package/@sopkit/slug)** | `npm i @sopkit/slug` | Multilingual, accent-normalized URL slug generator. | [jsDelivr](https://cdn.jsdelivr.net/npm/@sopkit/slug@1.0.2/+esm) · [unpkg](https://unpkg.com/@sopkit/slug@1.0.2/dist/index.js) · [esm.sh](https://esm.sh/@sopkit/slug@1.0.2) |
| **[`@sopkit/json`](https://www.npmjs.com/package/@sopkit/json)** | `npm i @sopkit/json` | Blazing-fast JSON validator, formatter, and minifier. | [jsDelivr](https://cdn.jsdelivr.net/npm/@sopkit/json@1.0.2/+esm) · [unpkg](https://unpkg.com/@sopkit/json@1.0.2/dist/index.js) · [esm.sh](https://esm.sh/@sopkit/json@1.0.2) |
| **[`@sopkit/color`](https://www.npmjs.com/package/@sopkit/color)** | `npm i @sopkit/color` | Complete HEX, RGB, and HSL colorspace converter. | [jsDelivr](https://cdn.jsdelivr.net/npm/@sopkit/color@1.0.2/+esm) · [unpkg](https://unpkg.com/@sopkit/color@1.0.2/dist/index.js) · [esm.sh](https://esm.sh/@sopkit/color@1.0.2) |
| **[`@sopkit/validator`](https://www.npmjs.com/package/@sopkit/validator)** | `npm i @sopkit/validator` | Lightweight email, URL, IP, credit card, and MAC address validation. | [jsDelivr](https://cdn.jsdelivr.net/npm/@sopkit/validator@1.0.2/+esm) · [unpkg](https://unpkg.com/@sopkit/validator@1.0.2/dist/index.js) · [esm.sh](https://esm.sh/@sopkit/validator@1.0.2) |
| **[`@sopkit/password`](https://www.npmjs.com/package/@sopkit/password)** | `npm i @sopkit/password` | Secure password generator and Shannon entropy analyzer. | [jsDelivr](https://cdn.jsdelivr.net/npm/@sopkit/password@1.0.2/+esm) · [unpkg](https://unpkg.com/@sopkit/password@1.0.2/dist/index.js) · [esm.sh](https://esm.sh/@sopkit/password@1.0.2) |
| **[`@sopkit/xml`](https://www.npmjs.com/package/@sopkit/xml)** | `npm i @sopkit/xml` | XML syntax validator, tree formatter, and minifier. | [jsDelivr](https://cdn.jsdelivr.net/npm/@sopkit/xml@1.0.1/+esm) · [unpkg](https://unpkg.com/@sopkit/xml@1.0.1/dist/index.js) · [esm.sh](https://esm.sh/@sopkit/xml@1.0.1) |
| **[`@sopkit/jwt`](https://www.npmjs.com/package/@sopkit/jwt)** | `npm i @sopkit/jwt` | Lightweight, zero-dependency JWT inspector and token decoder. | [jsDelivr](https://cdn.jsdelivr.net/npm/@sopkit/jwt@1.0.1/+esm) · [unpkg](https://unpkg.com/@sopkit/jwt@1.0.1/dist/index.js) · [esm.sh](https://esm.sh/@sopkit/jwt@1.0.1) |
| **[`@sopkit/hash`](https://www.npmjs.com/package/@sopkit/hash)** | `npm i @sopkit/hash` | High-performance SHA-256, SHA-512, MD5, and HMAC suite. | [jsDelivr](https://cdn.jsdelivr.net/npm/@sopkit/hash@1.0.1/+esm) · [unpkg](https://unpkg.com/@sopkit/hash@1.0.1/dist/index.js) · [esm.sh](https://esm.sh/@sopkit/hash@1.0.1) |
| **[`@sopkit/player`](https://www.npmjs.com/package/@sopkit/player)** | `npm i @sopkit/player` | Zero-dependency HTML5 video player engine with custom controls and PiP. | [jsDelivr](https://cdn.jsdelivr.net/npm/@sopkit/player@1.0.1/+esm) · [unpkg](https://unpkg.com/@sopkit/player@1.0.1/dist/index.js) · [esm.sh](https://esm.sh/@sopkit/player@1.0.1) |
| **[`@sopkit/csv`](https://www.npmjs.com/package/@sopkit/csv)** | `npm i @sopkit/csv` | RFC 4180 CSV parser/stringifier with headers and delimiter detection. | [jsDelivr](https://cdn.jsdelivr.net/npm/@sopkit/csv@1.0.0/+esm) · [unpkg](https://unpkg.com/@sopkit/csv@1.0.0/dist/index.js) · [esm.sh](https://esm.sh/@sopkit/csv@1.0.0) |
| **[`@sopkit/date`](https://www.npmjs.com/package/@sopkit/date)** | `npm i @sopkit/date` | Date arithmetic, deterministic formatting, relative time, business days. | [jsDelivr](https://cdn.jsdelivr.net/npm/@sopkit/date@1.0.0/+esm) · [unpkg](https://unpkg.com/@sopkit/date@1.0.0/dist/index.js) · [esm.sh](https://esm.sh/@sopkit/date@1.0.0) |
| **[`@sopkit/number`](https://www.npmjs.com/package/@sopkit/number)** | `npm i @sopkit/number` | Indian (lakh/crore) & international number formatting, bytes, ordinals. | [jsDelivr](https://cdn.jsdelivr.net/npm/@sopkit/number@1.0.0/+esm) · [unpkg](https://unpkg.com/@sopkit/number@1.0.0/dist/index.js) · [esm.sh](https://esm.sh/@sopkit/number@1.0.0) |
| **[`@sopkit/text`](https://www.npmjs.com/package/@sopkit/text)** | `npm i @sopkit/text` | Case conversions, truncation, word count, reading time, HTML stripping. | [jsDelivr](https://cdn.jsdelivr.net/npm/@sopkit/text@1.0.0/+esm) · [unpkg](https://unpkg.com/@sopkit/text@1.0.0/dist/index.js) · [esm.sh](https://esm.sh/@sopkit/text@1.0.0) |
| **[`@sopkit/url`](https://www.npmjs.com/package/@sopkit/url)** | `npm i @sopkit/url` | Query-string parse/build, parameter rewriting, URL normalisation. | [jsDelivr](https://cdn.jsdelivr.net/npm/@sopkit/url@1.0.0/+esm) · [unpkg](https://unpkg.com/@sopkit/url@1.0.0/dist/index.js) · [esm.sh](https://esm.sh/@sopkit/url@1.0.0) |

*Explore full documentation and live playgrounds at [sopkit.space/packages](https://sopkit.space/packages). Every library also works straight from a CDN with no build step, e.g. `import { parse } from "https://cdn.jsdelivr.net/npm/@sopkit/csv@1.0.0/+esm"`. Packages are licensed under the SopKit Non-Commercial License (see each package's LICENSE).*

---

## 🧰 Tools Directory

Browse SopKit's catalog of 991 tools across 22 categories (audited 12 Dec 2026 from `src/constants/tools.json`, excluding site/guide pages and category hubs):

| Category | Tools | Capabilities |
| :--- | :---: | :--- |
| **[💻 Developer Tools](https://sopkit.space/developer-tools)** | 181 | JSON Formatter · Base64 · UUID · Regex · JWT |
| **[🖼️ Image Tools](https://sopkit.space/image-tools)** | 118 | Compress · resize · crop · convert · vectorize |
| **[🛠️ Utility Tools](https://sopkit.space/other-tools)** | 93 | Unit converters · QR codes · timers · world clock |
| **[📄 PDF Tools](https://sopkit.space/pdf-tools)** | 87 | Merge · split · compress · OCR · sign |
| **[📝 Text Tools](https://sopkit.space/text-tools)** | 82 | Word counter · Markdown · diff · subtitles |
| **[📊 Data & Spreadsheets](https://sopkit.space/data-tools)** | 71 | CSV Studio · Excel · JSON · SQLite · XML |
| **[🧮 Calculators](https://sopkit.space/calculators)** | 69 | Finance · loan · GPA · science · construction |
| **[🎨 Design & Diagrams](https://sopkit.space/design-tools)** | 35 | Color contrast · CSS grids · SVG · Mermaid · 3D |
| **[🎲 Fun Generators](https://sopkit.space/generators)** | 33 | Names · bios · captions · letters |
| **[🎵 Audio Tools](https://sopkit.space/audio-tools)** | 29 | Trim · convert · equalize · record |
| **[🛡️ Privacy Tools](https://sopkit.space/privacy-tools)** | 23 | Password/email/header/policy checks |
| **[🔍 SEO Tools](https://sopkit.space/seo-tools)** | 21 | Sitemaps · robots.txt · JSON-LD · SERP preview |
| **[🎬 Video Tools](https://sopkit.space/video-tools)** | 20 | Compress · extract frames · convert |
| **[📱 Social & Creator](https://sopkit.space/social-media-tools)** | 17 | OG banners · resizers · captions |
| **[💼 Business & Docs](https://sopkit.space/business-tools)** | 17 | Invoices · quotes · receipts · margins |
| **[🎓 Exam Form Tools](https://sopkit.space/exam-tools)** | 16 | Photo/signature resize to official limits |
| **[🔐 Security & Crypto](https://sopkit.space/security-tools)** | 16 | AES-256-GCM · checksums · TOTP · key pairs |
| **[🤖 AI Prompt Tools](https://sopkit.space/ai-tools)** | 12 | Build, clean and compare prompts |
| **[📥 Extraction Tools](https://sopkit.space/extraction-tools)** | 11 | URLs, emails, numbers from text/HTML/CSV |
| **[🗂️ File & Archive Tools](https://sopkit.space/file-tools)** | 11 | ZIP studio · hex viewer · batch rename |
| **[📹 YouTube Tools](https://sopkit.space/youtube-tools)** | 10 | Tags · thumbnails · hashtags |
| **[🩺 Health & Fitness](https://sopkit.space/health)** | 5 | BMI · BMR · TDEE · macros |

> 🔍 **Need a specific tool?** Use the live instant search at [sopkit.space/search](https://sopkit.space/search) or explore [sopkit.space/online-tools](https://sopkit.space/online-tools).

---

## 🧩 Embed Any Tool on Your Site

Every SopKit tool is ready to embed into any website, blog, or CMS using a lightweight, sandboxed iframe.

```html
<!-- Example: Embed the SopKit PDF Editor / Compressor -->
<iframe
  src="https://sopkit.space/embed-tool/?id=pdf-editor&theme=dark"
  width="100%"
  height="680"
  frameborder="0"
  loading="lazy"
  sandbox="allow-scripts allow-same-origin allow-downloads allow-forms"
  style="border-radius: 12px; border: 1px solid rgba(255,255,255,0.1); max-width: 100%;"
  title="SopKit Sandboxed Tool Embed"
></iframe>
```

Customize theme (`theme=dark` or `theme=light`) and accent color directly via query parameters. Discover embed snippets for all tools on [sopkit.space/tool-id](https://sopkit.space/tool-id).

---

## 🏗️ Architecture & Invariants

SopKit is engineered with a strict **data-driven architecture** ensuring extreme speed, zero layout shift (zero CLS), and sandboxed execution:

```mermaid
flowchart TD
    subgraph Registry["Data Source of Truth"]
        toolsJSON["tools.json (991 audited tools)"]
        manualContent["generated-manual-content.ts (Unique SEO Content)"]
    end

    subgraph CoreEngine["SopKit Core Platform"]
        ToolLayout["ToolLayout (Server Rendered Shell)"]
        Dispatcher["IntentToolDispatcher (Dynamic Client Loader)"]
        DesignSystem["Shared Design System (ToolShell, ToolDropzone, ToolPanel)"]
    end

    subgraph Security["Security & Governance"]
        SSRF["SSRF Guard (Blocks Loopback/Private IPs)"]
        FileValidation["File Security (Magic Bytes & Decompression Bombs)"]
        CSP["Strict CSP & Zero-PII Telemetry"]
    end

    subgraph Edge["Cloudflare Pages Deployment"]
        NextEdge["Next.js 16 App Router"]
        OpenNext["OpenNext Cloudflare Adapter"]
    end

    Registry --> ToolLayout
    Registry --> CoreEngine
    ToolLayout --> Dispatcher
    Dispatcher --> DesignSystem
    DesignSystem --> Security
    CoreEngine --> Edge
```

### Key Architectural Standards
1. **Design System Invariant**: All interactive tool interfaces are built using centralized components (`ToolShell`, `ToolPanel`, `ToolDropzone`, `ToolModeTabs`, `ToolField`) from `@/components/tools/shared/design-system` — never hand-rolled wrappers.
2. **Central Dispatcher**: All dynamic tools load on-demand via `IntentToolDispatcher.tsx` to maintain minimal initial bundle weights (< 80 KiB).
3. **Strict Security Hardening**: SSRF defense blocks loopback, link-local, and RFC 1918 subnets (`src/server/security/ssrf.ts`). File uploads are guarded against decompression bombs and MIME tampering (`src/server/security/file-validation.ts`).
4. **Zero-CLS Monetization**: Any future advertisement container utilizes pre-reserved CSS containment with zero layout shift displacement (`SHOW_SCRIPTLY_ADS = false` globally enforced).

---

## 🏁 Getting Started

### Prerequisites
- [Bun](https://bun.sh/) v1.2+ (strongly recommended) or Node.js v20+
- Git

### Installation & Local Setup

```bash
# 1. Clone the repository
git clone https://github.com/SopKit/sopkit.github.io.git
cd sopkit.github.io

# 2. Install dependencies
bun install

# 3. Configure environment variables
cp .env.example .env.local

# 4. Start the Turbopack development server
bun dev
```

Visit [http://localhost:3000](http://localhost:3000) to view the application.

---

## 🧪 Verification & Health Checks

Run the verification pipeline before committing changes:

```bash
# 1. Validate tool registry integrity (0 duplicates, 991 tools)
bun scripts/validate-registry.ts

# 2. Run automated technical SEO & canonical validation
bun scripts/validate-seo-architecture.ts

# 3. Execute architecture, security, and SEO unit tests
bun test ./tests/unit/registry.test.ts ./tests/unit/budget.test.ts ./tests/unit/search.test.ts ./tests/unit/analytics.test.ts ./tests/seo/metadata.test.ts ./tests/seo/schema.test.ts ./tests/security/file-validation.test.ts ./tests/security/headers.test.ts ./tests/security/ssrf.test.ts

# 4. Audit sitemap URLs health (100% 200 OK)
bun scripts/audit-sitemap-urls.ts

# 5. Typecheck TypeScript codebase
bun run typecheck
```

> **Note**: Do not run production build commands (`bun run build`) in local development terminals. Production builds are handled automatically in CI/CD via OpenNext for Cloudflare Pages.

---

## 🤝 Contributing

Contributions are warmly welcomed! Please read our [Contributing Guide](CONTRIBUTING.md) and check [ARCHITECTURE.md](ARCHITECTURE.md) before submitting pull requests.

1. Fork the Project
2. Create your Feature Branch (`git checkout -b feat/NewAwesomeTool`)
3. Commit your Changes (`git commit -m 'feat(tool): add NewAwesomeTool'`)
4. Verify tests (`bun test:arch`)
5. Push to the Branch (`git push origin feat/NewAwesomeTool`)
6. Open a Pull Request

---

## 📄 License

Distributed under the **SopKit Non-Commercial License**. See [`LICENSE`](LICENSE) for complete details.

---

<div align="center">

### ⭐ Support SopKit

If you find these tools useful:
- **Star the repo** — it helps more developers discover privacy-first tools
- Open a simple issue (tool request, bug, UX feedback)
- Check the [good first issues](https://github.com/SopKit/sopkit.github.io/issues?q=is%3Aissue+is%3Aopen+label%3A%22good+first+issue%22)

Even small contributions make a difference.

[![Stargazers repo roster for @SopKit/sopkit.github.io](https://reporoster.com/stars/SopKit/sopkit.github.io)](https://github.com/SopKit/sopkit.github.io/stargazers)

<br />

Crafted with ❤️ and high-performance TypeScript.

</div>
