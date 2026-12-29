import { Metadata } from "next";
import Link from "@/components/shared/AppLink";
import { notFound } from "next/navigation";
import { Package, Terminal, ArrowRight, ExternalLink, Code2, BookOpen, ChevronRight, Cpu } from "lucide-react";
import BreadcrumbsEnhanced from "@/components/seo/BreadcrumbsEnhanced";
import { Suspense } from "react";
import { GITHUB_REPO_URL, SITE_URL } from "@/constants/config";

// Package definition database
const PACKAGES_MAP: Record<string, any> = {
	cli: {
		name: "@sopkit/cli",
		badge: "CLI Tool",
		version: "1.2.1",
		description: "Twenty SopKit utilities in one terminal menu: inspect and merge PDFs, format JSON, hash text, decode JWTs, create UUIDs and convert colors.",
		npmLink: "https://www.npmjs.com/package/@sopkit/cli",
		githubLink: `${GITHUB_REPO_URL}/tree/main/packages/cli`,
		installCmd: "npx @sopkit/cli",
		detailedDesc: "SopKit CLI is designed for developers who love keyboard-first workflows. It packages all standard SopKit utilities (Base64, UUID, URL Slug, JSON, and Color convert) into a single, interactive CLI console. No web browser required.",
		rivals: {
			title: "Rivals Comparison",
			legacyName: "Individual manual shell scripts",
			reasons: [
				{ metric: "Workflow", ours: "Single interactive prompt console", legacy: "Fragmented CLI scripts" },
				{ metric: "Dependencies", ours: "0 (Zero dependencies)", legacy: "Heavy node-modules trees" },
				{ metric: "Speed", ours: "Instant boots (< 50ms)", legacy: "Varies" }
			]
		},
		api: [
			{ name: "npx @sopkit/cli", desc: "Instantly run the interactive dashboard in your shell without permanent installations." },
			{ name: "npm i -g @sopkit/cli", desc: "Install globally to add the 'sopkit' shortcut tool." }
		],
		usage: `# Run standard dashboard
npx @sopkit/cli

# Run after global install
sopkit`
	},
	base64: {
		name: "@sopkit/base64",
		badge: "Encoding",
		version: "1.0.2",
		description: "Unicode-safe and URL-safe Base64 encoder and decoder for browsers and Node.js. Handles emoji and multi-byte text that btoa and atob cannot.",
		npmLink: "https://www.npmjs.com/package/@sopkit/base64",
		githubLink: `${GITHUB_REPO_URL}/tree/main/packages/base64`,
		installCmd: "npm install @sopkit/base64",
		toolLink: "/base64-tool/",
		detailedDesc: "Standard JavaScript btoa and atob functions fail on multi-byte UTF-8 Unicode characters (like Emojis). @sopkit/base64 fixes this natively, providing complete encoding safety and additional URL-Safe encoders.",
		rivals: {
			title: "Rivals Comparison",
			legacyName: "js-base64",
			reasons: [
				{ metric: "Unicode Safe", ours: "Built-in (Native standard fix)", legacy: "Requires custom buffer hacks" },
				{ metric: "URL Safe mode", ours: "Supported (urlEncode / urlDecode)", legacy: "Manual character replace needed" },
				{ metric: "Bundle size", ours: "1.05 KB (minified)", legacy: "4.8 KB" }
			]
		},
		api: [
			{ name: "encode(input: string): string", desc: "Encodes string into standard Base64 representation." },
			{ name: "decode(input: string): string", desc: "Decodes standard Base64 string back into UTF-8 representation." },
			{ name: "urlEncode(input: string): string", desc: "Encodes string into URL-safe Base64 representation." },
			{ name: "urlDecode(input: string): string", desc: "Decodes URL-safe Base64 representation." }
		],
		usage: `import { encode, decode, urlEncode, urlDecode } from "@sopkit/base64";

const enc = encode("SopKit 🚀"); // "U29wS2l0IPCZiQ=="
const dec = decode(enc); // "SopKit 🚀"`
	},
	uuid: {
		name: "@sopkit/uuid",
		badge: "Security & ID",
		version: "1.0.2",
		description: "Generate and validate UUID v4 and v1 identifiers in TypeScript. Random IDs come from the Web Crypto API, and the package has no dependencies.",
		npmLink: "https://www.npmjs.com/package/@sopkit/uuid",
		githubLink: `${GITHUB_REPO_URL}/tree/main/packages/uuid`,
		installCmd: "npm install @sopkit/uuid",
		toolLink: "/uuid-generator/",
		detailedDesc: "Provides cryptographically secure random identifiers (v4) using global Web Crypto API and timestamp-based (v1) UUIDs. Optimized for high concurrency, zero-dependency, and extreme performance.",
		rivals: {
			title: "Rivals Comparison",
			legacyName: "uuid",
			reasons: [
				{ metric: "Size", ours: "1.4 KB", legacy: "12 KB" },
				{ metric: "Dependencies", ours: "0 (Zero dependencies)", legacy: "2+ dependencies" },
				{ metric: "Standard Support", ours: "Native Web Crypto API", legacy: "Requires Node runtime shims" }
			]
		},
		api: [
			{ name: "v4(): string", desc: "Generates a secure UUID v4." },
			{ name: "v1(): string", desc: "Generates a timestamp-based UUID v1." },
			{ name: "validate(uuid: string): boolean", desc: "Validates string structure." }
		],
		usage: `import { v4, validate } from "@sopkit/uuid";

const id = v4(); // "9b1deb4d-3b7d-4bad-9bdd-2b0d7b3dcb6d"
console.log(validate(id)); // true`
	},
	slug: {
		name: "@sopkit/slug",
		badge: "Text Utility",
		version: "1.0.2",
		description: "Turn titles into clean, URL-safe slugs in TypeScript. Converts accented characters such as é, ü and ç to plain ASCII and strips symbols.",
		npmLink: "https://www.npmjs.com/package/@sopkit/slug",
		githubLink: `${GITHUB_REPO_URL}/tree/main/packages/slug`,
		installCmd: "npm install @sopkit/slug",
		toolLink: "/slug-generator/",
		detailedDesc: "Translates complex accent characters (like é, ü, ç, ö) into regular ASCII representations. Clean URL optimization ensures symbols are stripped correctly to boost SEO visibility.",
		rivals: {
			title: "Rivals Comparison",
			legacyName: "slugify",
			reasons: [
				{ metric: "Diacritics fix", ours: "Unicode normalisation mapping", legacy: "Manual replace arrays" },
				{ metric: "Dependencies", ours: "0 (Zero dependencies)", legacy: "Includes nested dependencies" },
				{ metric: "Bundle size", ours: "1.05 KB", legacy: "6 KB" }
			]
		},
		api: [
			{ name: "slugify(text: string, options?: SlugOptions): string", desc: "Converts text to slug with customized options." },
			{ name: "isValid(slug: string): boolean", desc: "Checks if a string conforms to slug format." }
		],
		usage: `import { slugify } from "@sopkit/slug";

const slug = slugify("Café & Résumé!", { lowercase: true }); // "cafe-resume"`
	},
	json: {
		name: "@sopkit/json",
		badge: "Developer Tools",
		version: "1.0.2",
		description: "Validate, format and minify JSON in TypeScript. Syntax errors come back with the exact line and column instead of a vague parse message.",
		npmLink: "https://www.npmjs.com/package/@sopkit/json",
		githubLink: `${GITHUB_REPO_URL}/tree/main/packages/json`,
		installCmd: "npm install @sopkit/json",
		toolLink: "/json-formatter/",
		detailedDesc: "Standard JSON.parse errors are notoriously vague. @sopkit/json parses raw strings and details precisely where a syntax error occurred, returning line numbers and column positions to improve development velocity.",
		rivals: {
			title: "Rivals Comparison",
			legacyName: "jsonlint",
			reasons: [
				{ metric: "Size", ours: "1.53 KB", legacy: "34 KB" },
				{ metric: "Dependencies", ours: "0 (Zero dependencies)", legacy: "2+ dependencies" },
				{ metric: "Precision", ours: "Detailed V8/JSC regex index mapping", legacy: "Basic parser exceptions" }
			]
		},
		api: [
			{ name: "validate(jsonStr: string): ValidationResult", desc: "Parses and returns validation details." },
			{ name: "format(jsonStr: string, options?: FormatOptions): string", desc: "Beautifies JSON with custom spacing." },
			{ name: "minify(jsonStr: string): string", desc: "Collapses JSON layout." }
		],
		usage: `import { validate } from "@sopkit/json";

const res = validate("{invalid}");
console.log(res.line, res.column); // prints line/col offsets`
	},
	color: {
		name: "@sopkit/color",
		badge: "Design Utility",
		version: "1.0.2",
		description: "Convert colors between HEX, RGB and HSL in TypeScript. A small helper for dynamic themes, dashboards, canvas rendering and color palettes.",
		npmLink: "https://www.npmjs.com/package/@sopkit/color",
		githubLink: `${GITHUB_REPO_URL}/tree/main/packages/color`,
		installCmd: "npm install @sopkit/color",
		toolLink: "/hex-to-rgb-converter/",
		detailedDesc: "A lightweight color math engine. Ideal for dynamic themes, UI dashboards, canvas rendering, and color palette creation.",
		rivals: {
			title: "Rivals Comparison",
			legacyName: "color / color-convert",
			reasons: [
				{ metric: "Dependencies", ours: "0 (Zero dependencies)", legacy: "Has downstream dependencies" },
				{ metric: "Weight", ours: "2.3 KB", legacy: "28 KB" },
				{ metric: "Tree-Shaking", ours: "Fully supported (ESM Named exports)", legacy: "Often imports large modules" }
			]
		},
		api: [
			{ name: "hexToRgb(hex: string): RGB", desc: "Converts HEX color string to RGB." },
			{ name: "rgbToHex(r, g, b): string", desc: "Converts RGB components to HEX." },
			{ name: "rgbToHsl(r, g, b): HSL", desc: "Converts RGB to HSL components." },
			{ name: "hslToRgb(h, s, l): RGB", desc: "Converts HSL to RGB components." }
		],
		usage: `import { hexToRgb, rgbToHsl } from "@sopkit/color";

const rgb = hexToRgb("#3b82f6");
const hsl = rgbToHsl(rgb.r, rgb.g, rgb.b);`
	},
	validator: {
		name: "@sopkit/validator",
		badge: "Validation",
		version: "1.0.2",
		description: "Check email addresses, URLs, domains, IP and MAC addresses, and card numbers (Luhn checksum) in TypeScript. Each check returns true or false.",
		npmLink: "https://www.npmjs.com/package/@sopkit/validator",
		githubLink: `${GITHUB_REPO_URL}/tree/main/packages/validator`,
		installCmd: "npm install @sopkit/validator",
		toolLink: "/meta-tag-checker/",
		detailedDesc: "Legitimate email, credit card, and URL validators are often bloated. @sopkit/validator consolidates top-tier regex patterns and Luhn checkers into an extremely small package.",
		rivals: {
			title: "Rivals Comparison",
			legacyName: "validator",
			reasons: [
				{ metric: "Dependencies", ours: "0 (Zero dependencies)", legacy: "0" },
				{ metric: "Bundle size", ours: "2.23 KB", legacy: "42 KB" },
				{ metric: "Optimization", ours: "Strict tree-shaking support", legacy: "Often imports the whole library" }
			]
		},
		api: [
			{ name: "isEmail(email: string): boolean", desc: "Validates email address format." },
			{ name: "isUrl(url: string): boolean", desc: "Checks for valid parseable URL links." },
			{ name: "isDomain(domain: string): boolean", desc: "Checks domain name format." },
			{ name: "isIp(ip: string): boolean", desc: "Checks IPv4 or IPv6 format." },
			{ name: "isCreditCard(cardNumber: string): boolean", desc: "Checks credit cards using Luhn algorithm." }
		],
		usage: `import { isEmail, isCreditCard } from "@sopkit/validator";

isEmail("test@sopkit.com"); // true
isCreditCard("49927398716");`
	},
	password: {
		name: "@sopkit/password",
		badge: "Security & Crypto",
		version: "1.0.2",
		description: "Generate random passwords and measure their strength in TypeScript. Strength is scored by character pool and bits of entropy, not length alone.",
		npmLink: "https://www.npmjs.com/package/@sopkit/password",
		githubLink: `${GITHUB_REPO_URL}/tree/main/packages/password`,
		installCmd: "npm install @sopkit/password",
		toolLink: "/password-generator/",
		detailedDesc: "Generate secure random string passwords and perform strength checks based on pool variety and bit entropy (Shannon Entropy scale) rather than basic length metrics.",
		rivals: {
			title: "Rivals Comparison",
			legacyName: "generate-password / password-sheriff",
			reasons: [
				{ metric: "Entropy Checks", ours: "Supported (calculates bits of entropy)", legacy: "Rarely supported natively" },
				{ metric: "Bundle size", ours: "3.1 KB", legacy: "18 KB" },
				{ metric: "Guaranteed chars", ours: "Forces 1 char from each enabled pool", legacy: "Varies" }
			]
		},
		api: [
			{ name: "generate(options?: GeneratorOptions): string", desc: "Generates secure random password." },
			{ name: "analyze(password: string): StrengthResult", desc: "Returns score, label, entropy, and tips." }
		],
		usage: `import { generate, analyze } from "@sopkit/password";

const pass = generate({ length: 16 });
const res = analyze(pass);`
	},
	xml: {
		name: "@sopkit/xml",
		badge: "Developer Tools",
		version: "1.0.1",
		description: "Format, validate and minify XML in TypeScript. Validation reports mismatched or unclosed tags, and the formatter takes any indent size.",
		npmLink: "https://www.npmjs.com/package/@sopkit/xml",
		githubLink: `${GITHUB_REPO_URL}/tree/main/packages/xml`,
		installCmd: "npm install @sopkit/xml",
		toolLink: "/xml-formatter/",
		detailedDesc: "Parse, format, minify, and strictly validate XML data structures on the client side with zero telemetry.",
		rivals: {
			title: "Rivals Comparison",
			legacyName: "xml-beautifier / prettier-plugin-xml",
			reasons: [
				{ metric: "Bundle size", ours: "2.4 KB", legacy: "40 KB+" },
				{ metric: "Browser Support", ours: "Native parser + fallback", legacy: "Requires polyfills" },
				{ metric: "Dependencies", ours: "0", legacy: "Multiple" }
			]
		},
		api: [
			{ name: "validate(xmlStr: string): ValidationResult", desc: "Performs strict validation on tags and returns errors." },
			{ name: "format(xmlStr: string, indentSize?: number): string", desc: "Formats raw XML into standard indented layouts." },
			{ name: "minify(xmlStr: string): string", desc: "Compacts XML by removing extra whitespace." }
		],
		usage: `import { format, validate } from "@sopkit/xml";

const result = validate("<tag>val</tag>");
const clean = format("<tag>val</tag>", 2);`
	},
	jwt: {
		name: "@sopkit/jwt",
		badge: "Security & Crypto",
		version: "1.0.1",
		description: "Decode JSON Web Tokens and check their format in TypeScript. Reads the header and payload locally, so tokens are never sent to a server.",
		npmLink: "https://www.npmjs.com/package/@sopkit/jwt",
		githubLink: `${GITHUB_REPO_URL}/tree/main/packages/jwt`,
		installCmd: "npm install @sopkit/jwt",
		toolLink: "/jwt-decoder/",
		detailedDesc: "Extract metadata and claims securely from JWT strings entirely client-side without sending tokens to any server.",
		rivals: {
			title: "Rivals Comparison",
			legacyName: "jwt-decode",
			reasons: [
				{ metric: "Bundle size", ours: "1.2 KB", legacy: "4.8 KB" },
				{ metric: "Unicode safety", ours: "Guaranteed (UTF-8 bytes safety check)", legacy: "Fails on emojis" },
				{ metric: "Validation", ours: "Checks token parts structure", legacy: "Throws directly without safety checks" }
			]
		},
		api: [
			{ name: "decode(token: string): DecodedJWT", desc: "Splits and decodes token components." },
			{ name: "verifyFormat(token: string): boolean", desc: "Checks for valid three-part Base64Url pattern format." }
		],
		usage: `import { decode, verifyFormat } from "@sopkit/jwt";

if (verifyFormat(myToken)) {
  const result = decode(myToken);
  console.log(result.header.alg);
}`
	},
	hash: {
		name: "@sopkit/hash",
		badge: "Crypto & Hash",
		version: "1.0.1",
		description: "SHA-256, SHA-512, SHA-1, MD5 and HMAC-SHA256 in TypeScript. The SHA functions use Web Crypto and fall back to Node's crypto module.",
		npmLink: "https://www.npmjs.com/package/@sopkit/hash",
		githubLink: `${GITHUB_REPO_URL}/tree/main/packages/hash`,
		installCmd: "npm install @sopkit/hash",
		toolLink: "/sha256-hash-generator/",
		detailedDesc: "Zero-dependency cryptographic hashing for modern runtimes. Built on the Web Crypto API with a fast synchronous pure-JS MD5 engine and timing-safe hash comparison.",
		rivals: {
			title: "Rivals Comparison",
			legacyName: "crypto-js / js-sha256",
			reasons: [
				{ metric: "Dependencies", ours: "0 (Pure standard APIs)", legacy: "Heavy legacy baggage" },
				{ metric: "Bundle size", ours: "1.6 KB (minified)", legacy: "40 KB+" },
				{ metric: "Modern APIs", ours: "Native Web Crypto + ESM", legacy: "CommonJS legacy wrappers" }
			]
		},
		api: [
			{ name: "sha256(data: string | Uint8Array): Promise<string>", desc: "Computes standard SHA-256 digest." },
			{ name: "sha512(data: string | Uint8Array): Promise<string>", desc: "Computes SHA-512 digest." },
			{ name: "sha1(data: string | Uint8Array): Promise<string>", desc: "Computes legacy SHA-1 digest." },
			{ name: "md5(data: string): string", desc: "Computes synchronous MD5 hexadecimal digest." },
			{ name: "hmacSha256(key, message): Promise<string>", desc: "Computes HMAC-SHA256 signature." },
			{ name: "compareHash(a: string, b: string): boolean", desc: "Constant-time string comparison mitigating timing attacks." }
		],
		usage: `import { sha256, md5, compareHash } from "@sopkit/hash";

const hash = await sha256("hello world");
const md5Hash = md5("hello world");
const matches = compareHash(hash, expectedHash);`
	},
	player: {
		name: "@sopkit/player",
		badge: "Media & Player",
		version: "1.0.1",
		description: "Zero-dependency, modern HTML5 video player engine with custom controls, PiP, keyboard shortcuts, and theme support.",
		npmLink: "https://www.npmjs.com/package/@sopkit/player",
		githubLink: `${GITHUB_REPO_URL}/tree/main/packages/player`,
		installCmd: "npm install @sopkit/player",
		toolLink: "/ai-video-summarizer",
		detailedDesc: "A lightweight, zero-dependency HTML5 video player engine designed for modern web apps. Features floating gradient controls, smooth progress scrubbing, Picture-in-Picture, full keyboard shortcuts, and custom styling.",
		rivals: {
			title: "Rivals Comparison",
			legacyName: "video.js / plyr",
			reasons: [
				{ metric: "Dependencies", ours: "0 (Zero dependencies)", legacy: "Heavy bundle & CSS baggage" },
				{ metric: "Bundle size", ours: "4.2 KB (minified)", legacy: "150 KB+ (video.js)" },
				{ metric: "Modern APIs", ours: "Native Web PiP & Fullscreen", legacy: "Legacy DOM polyfills" }
			]
		},
		api: [
			{ name: "createPlayer(options: SopKitPlayerOptions): SopKitPlayer", desc: "Factory to instantiate player in any DOM container." },
			{ name: "player.togglePlay(): void", desc: "Toggles play/pause." },
			{ name: "player.pause(): void", desc: "Pauses active video playback." },
			{ name: "player.seek(seconds: number): void", desc: "Seeks directly to timestamp in seconds." },
			{ name: "player.setPlaybackRate(rate: number): void", desc: "Changes speed (0.5x, 1x, 1.25x, 1.5x, 2x)." },
			{ name: "player.setVolume(volume: number): void", desc: "Sets volume (0-1); toggleMute() mutes/unmutes." },
			{ name: "player.getState(): PlayerState", desc: "Snapshot: playing, currentTime, duration, volume, muted, playbackRate, isFullscreen, isPip." },
			{ name: "isPipSupported(): boolean / isFullscreenSupported(): boolean", desc: "Browser capability checks for PiP and fullscreen." },
			{ name: "player.on(event, handler): () => void", desc: "Subscribes to playback state events with cleanup callback." }
		],
		usage: `import { createPlayer } from "@sopkit/player";

const player = createPlayer({
  container: "#video-container",
  src: "https://example.com/video.mp4",
  poster: "https://example.com/cover.jpg",
  themeColor: "#06b6d4"
});

player.on("play", (state) => {
  console.log("Playing at:", state.currentTime);
});`
	},
	csv: {
		name: "@sopkit/csv",
		badge: "Data & Format",
		version: "1.0.0",
		description: "RFC 4180 CSV parser and stringifier with quoted-field handling, header-row objects, custom delimiters, and delimiter detection.",
		npmLink: "https://www.npmjs.com/package/@sopkit/csv",
		githubLink: `${GITHUB_REPO_URL}/tree/main/packages/csv`,
		installCmd: "npm install @sopkit/csv",
		detailedDesc: "Spreadsheet exports break naive split(',') parsers: quoted commas, escaped quotes, and embedded newlines. @sopkit/csv handles the full RFC 4180 grammar in both directions, with header-row objects and TSV/PSV delimiter support.",
		rivals: {
			title: "Rivals Comparison",
			legacyName: "papaparse",
			reasons: [
				{ metric: "Dependencies", ours: "0 (Zero dependencies)", legacy: "Single-purpose but comparatively large" },
				{ metric: "Formats", ours: "Parse + stringify + detect", legacy: "Parse-focused" },
				{ metric: "Types", ours: "Strict TypeScript, dual ESM + CJS", legacy: "Ships its own types" }
			]
		},
		api: [
			{ name: "parse(text: string, options?: CsvParseOptions): string[][]", desc: "Parses CSV into rows of fields." },
			{ name: "parseObjects(text: string, options?: CsvParseOptions): Record<string, string>[]", desc: "Header-row parsing into objects." },
			{ name: "stringify(rows, options?: CsvStringifyOptions): string", desc: "Serialises arrays or objects with correct quoting." },
			{ name: "detectDelimiter(text: string): string", desc: "Guesses comma/semicolon/tab/pipe from the first line." }
		],
		usage: `import { parse, parseObjects, stringify } from "@sopkit/csv";

const rows = parseObjects("name,age\nAda,36");
const csv = stringify(rows);`
	},
	date: {
		name: "@sopkit/date",
		badge: "Date & Time",
		version: "1.0.0",
		description: "Date arithmetic, deterministic token formatting with no Intl locale surprises, relative time, and business-day helpers.",
		npmLink: "https://www.npmjs.com/package/@sopkit/date",
		githubLink: `${GITHUB_REPO_URL}/tree/main/packages/date`,
		installCmd: "npm install @sopkit/date",
		detailedDesc: "Intl formatting varies by runtime and locale, which breaks snapshots and server/client hydration. @sopkit/date formats deterministically with fixed English tokens, and adds business-day arithmetic that skips weekends.",
		rivals: {
			title: "Rivals Comparison",
			legacyName: "date-fns / dayjs",
			reasons: [
				{ metric: "Dependencies", ours: "0 (Zero dependencies)", legacy: "0, but far larger surface" },
				{ metric: "Formatting", ours: "Deterministic, locale-free", legacy: "Locale-dependent output" },
				{ metric: "Business days", ours: "Built in", legacy: "Plugin or manual" }
			]
		},
		api: [
			{ name: "addDays / addMonths / addYears(input, n): Date", desc: "Calendar arithmetic; month ends clamp (Jan 31 + 1mo = Feb 28)." },
			{ name: "diffDays(a, b): number", desc: "Whole calendar days between two dates." },
			{ name: "addBusinessDays(input, days) / businessDaysBetween(a, b)", desc: "Mon-Fri arithmetic skipping weekends." },
			{ name: "formatDate(input, pattern?): string", desc: "Token formatting: YYYY-MM-DD, DD MMM YYYY, hh:mm A, and more." },
			{ name: "relativeTime(input, options?): string", desc: "Fixed-English relative time like '5 minutes ago'." }
		],
		usage: `import { addBusinessDays, formatDate, relativeTime } from "@sopkit/date";

formatDate(addBusinessDays("2026-12-11T12:00:00", 1), "DD MMM YYYY");
relativeTime("2026-12-12T11:55:00", { from: "2026-12-12T12:00:00" }); // "5 minutes ago"`
	},
	number: {
		name: "@sopkit/number",
		badge: "Number Format",
		version: "1.0.0",
		description: "Indian (lakh/crore) and international digit grouping, compact notation, byte sizes, ordinals, and float-safe rounding.",
		npmLink: "https://www.npmjs.com/package/@sopkit/number",
		githubLink: `${GITHUB_REPO_URL}/tree/main/packages/number`,
		installCmd: "npm install @sopkit/number",
		detailedDesc: "Indian users read 1,23,45,678 and 5.6Cr, not 12,345,678 and 56M. @sopkit/number formats both systems deterministically without Intl, plus byte sizes and ordinals.",
		rivals: {
			title: "Rivals Comparison",
			legacyName: "Intl.NumberFormat wrappers",
			reasons: [
				{ metric: "Indian grouping", ours: "Native lakh/crore", legacy: "Locale-dependent" },
				{ metric: "Compact", ours: "K/L/Cr and K/M/B/T", legacy: "One system per locale" },
				{ metric: "Dependencies", ours: "0 (Zero dependencies)", legacy: "Varies" }
			]
		},
		api: [
			{ name: "formatIndian(value: number, decimals?): string", desc: "Indian digit grouping: 1,23,45,678." },
			{ name: "formatInternational(value: number, decimals?): string", desc: "Groups of three: 12,345,678." },
			{ name: "formatCompactIndian(value: number): string", desc: "3.4L, 5.6Cr compact notation." },
			{ name: "formatBytes(bytes: number, options?): string", desc: "Human byte sizes: 1.5 KiB." },
			{ name: "ordinal(value: number): string", desc: "1st, 2nd, 3rd, 21st." }
		],
		usage: `import { formatIndian, formatCompactIndian } from "@sopkit/number";

formatIndian(12345678.5);      // "1,23,45,678.5"
formatCompactIndian(56000000); // "5.6Cr"`
	},
	text: {
		name: "@sopkit/text",
		badge: "Text Tools",
		version: "1.0.0",
		description: "Case conversions, word-boundary truncation, word counting, reading time, and HTML stripping with entity decoding.",
		npmLink: "https://www.npmjs.com/package/@sopkit/text",
		githubLink: `${GITHUB_REPO_URL}/tree/main/packages/text`,
		installCmd: "npm install @sopkit/text",
		detailedDesc: "The text helpers every product rewrites: camel/Pascal/snake/kebab/CONSTANT case from any input style, truncation that respects word boundaries, reading-time estimates, and safe HTML-to-text conversion.",
		rivals: {
			title: "Rivals Comparison",
			legacyName: "lodash string helpers",
			reasons: [
				{ metric: "Dependencies", ours: "0 (Zero dependencies)", legacy: "Large utility bundle" },
				{ metric: "Case input", ours: "Any style, incl. acronyms", legacy: "Varies" },
				{ metric: "Reading time", ours: "Built in", legacy: "Separate package" }
			]
		},
		api: [
			{ name: "camelCase / pascalCase / snakeCase / kebabCase / constantCase", desc: "Case conversions accepting any input style." },
			{ name: "truncate(text, maxLength, options?): string", desc: "Ellipsis truncation, optional word boundary." },
			{ name: "wordCount(text: string): number", desc: "Whitespace-separated word count." },
			{ name: "readingTime(text, wpm?): ReadingTimeResult", desc: "Words, minutes, and a '4 min read' label." },
			{ name: "stripHtml(html: string): string", desc: "Tags/script/style removed, entities decoded." }
		],
		usage: `import { camelCase, readingTime, stripHtml } from "@sopkit/text";

camelCase("hello brave world"); // "helloBraveWorld"
readingTime(article).text;      // "4 min read"`
	},
	url: {
		name: "@sopkit/url",
		badge: "URL Tools",
		version: "1.0.0",
		description: "Query-string parse/build with repeated-key support, parameter rewriting on relative or absolute URLs, and canonical URL normalisation.",
		npmLink: "https://www.npmjs.com/package/@sopkit/url",
		githubLink: `${GITHUB_REPO_URL}/tree/main/packages/url`,
		installCmd: "npm install @sopkit/url",
		detailedDesc: "URLSearchParams encodes spaces as '+' and cannot rewrite relative URLs cleanly. @sopkit/url parses repeated keys into arrays, encodes slug-safely with %20, preserves fragments, and normalises URLs for canonical comparison.",
		rivals: {
			title: "Rivals Comparison",
			legacyName: "query-string / qs",
			reasons: [
				{ metric: "Dependencies", ours: "0 (Zero dependencies)", legacy: "Has downstream dependencies" },
				{ metric: "Relative URLs", ours: "Supported", legacy: "Absolute only" },
				{ metric: "Normalisation", ours: "Sort, strip tracking, default ports", legacy: "Manual" }
			]
		},
		api: [
			{ name: "parseQuery(input: string): QueryParams", desc: "Repeated keys collect into arrays." },
			{ name: "buildQuery(params): string", desc: "Slug-safe %20 encoding, skips null/undefined." },
			{ name: "setQueryParam(url, key, value) / removeQueryParam(url, key)", desc: "Rewrites parameters, preserving path and fragment." },
			{ name: "normalizeUrl(input: string, options?): string", desc: "Canonical form: sorted query, no default port/tracking params." },
			{ name: "isValidUrl(input: string, protocols?): boolean", desc: "Absolute-URL validation." }
		],
		usage: `import { parseQuery, setQueryParam, normalizeUrl } from "@sopkit/url";

parseQuery("?a=1&b=2&b=3"); // { a: "1", b: ["2", "3"] }
setQueryParam("/search?q=a#top", "page", 2); // "/search?q=a&page=2#top"`
	},
	sopkit: {
		name: "@sopkit/sopkit",
		badge: "Toolkit CLI",
		version: "1.0.3",
		description: "Offline developer commands for the terminal: UUIDs, epoch timestamps, text case, Base64, URL parsing, byte sizes and HTTP status codes.",
		npmLink: "https://www.npmjs.com/package/@sopkit/sopkit",
		githubLink: `${GITHUB_REPO_URL}/tree/main/packages/sopkit`,
		installCmd: "npx @sopkit/sopkit",
		detailedDesc: "The full SopKit terminal suite: UUIDs, timestamps, case conversion, lorem ipsum, URL inspection, hashes, slugs, passwords, colors, and validators — offline, zero tracking, instant via npx.",
		rivals: {
			title: "Rivals Comparison",
			legacyName: "Individual manual shell scripts",
			reasons: [
				{ metric: "Dependencies", ours: "0 (Zero dependencies)", legacy: "Heavy node-modules trees" },
				{ metric: "Workflow", ours: "Single interactive console + one-liners", legacy: "Fragmented CLI scripts" },
				{ metric: "Install", ours: "npx, zero install", legacy: "Manual setup" }
			]
		},
		api: [
			{ name: "npx @sopkit/sopkit", desc: "Run the interactive toolkit without installing." },
			{ name: "npm i -g @sopkit/sopkit", desc: "Install globally to add the 'sopkit' command." }
		],
		usage: `# Run without installing
npx @sopkit/sopkit

# Direct commands after global install
sopkit uuid v4 3
sopkit hash sha256 "secret"`
	}
};

interface PageProps {
	params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
	return Object.keys(PACKAGES_MAP).map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
	const { slug } = await params;
	const pkg = PACKAGES_MAP[slug];
	if (!pkg) return {};

	return {
		title: `${pkg.name} — Premium Developer Package`,
		description: pkg.description,
		alternates: {
			canonical: `${SITE_URL}/packages/${slug}`,
		},
		openGraph: {
			title: `${pkg.name} — Reusable TypeScript Utility`,
			description: pkg.description,
			url: `${SITE_URL}/packages/${slug}`,
			images: [{ url: "/og-images/packages.png" }],
		},
	};
}

export default async function PackageDetailPage({ params }: PageProps) {
	const { slug } = await params;
	const pkg = PACKAGES_MAP[slug];

	if (!pkg) {
		notFound();
	}

	const packageSchema = {
		"@context": "https://schema.org",
		"@type": "SoftwareApplication",
		"name": pkg.name,
		"description": pkg.description,
		"applicationCategory": "DeveloperApplication",
		"operatingSystem": "All",
		"releaseNotes": `v${pkg.version}`,
		"offers": {
			"@type": "Offer",
			"price": "0",
			"priceCurrency": "USD"
		}
	};

	return (
		<div className="min-h-screen bg-background text-foreground flex flex-col antialiased">
			<script
				type="application/ld+json"
				dangerouslySetInnerHTML={{
					__html: JSON.stringify(packageSchema),
				}}
			/>
			<div className="flex-grow">
				{/* Top Header */}
				<section className="relative overflow-hidden bg-gradient-to-b from-primary/[0.03] via-transparent to-transparent py-12 md:py-16 border-b border-border/10">
					<div className="container mx-auto max-w-5xl px-4">
						<Suspense fallback={null}>
							<BreadcrumbsEnhanced suppressSchema={true} />
						</Suspense>

						<div className="mt-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
							<div className="space-y-3">
								<div className="flex items-center gap-3">
									<span className="text-[10px] font-bold uppercase tracking-widest text-primary bg-primary/10 px-2.5 py-1 rounded">
										{pkg.badge}
									</span>
									<span className="text-xs font-semibold text-muted-foreground">
										v{pkg.version}
									</span>
								</div>
								<h1 className="text-3xl md:text-5xl font-black text-foreground tracking-tight leading-tight">
									{pkg.name}
								</h1>
								<p className="text-base text-muted-foreground max-w-3xl leading-relaxed">
									{pkg.description}
								</p>
							</div>

							<div className="flex flex-wrap gap-2 md:self-end">
								<a
									href={pkg.npmLink}
									target="_blank"
									rel="noopener noreferrer"
									className="inline-flex items-center gap-1.5 rounded-full border border-border px-4 py-2 text-xs font-bold text-muted-foreground hover:text-primary hover:border-primary/30 transition-all duration-200"
								>
									<Package className="h-3.5 w-3.5" />
									NPM Page
									<ExternalLink className="h-3 w-3" />
								</a>
								<a
									href={pkg.githubLink}
									target="_blank"
									rel="noopener noreferrer"
									className="inline-flex items-center gap-1.5 rounded-full border border-border px-4 py-2 text-xs font-bold text-muted-foreground hover:text-primary hover:border-primary/30 transition-all duration-200"
								>
									<Code2 className="h-3.5 w-3.5" />
									GitHub
									<ExternalLink className="h-3 w-3" />
								</a>
								{pkg.toolLink && (
									<Link
										href={pkg.toolLink}
										className="inline-flex items-center gap-1.5 rounded-full bg-primary text-primary-foreground px-5 py-2 text-xs font-bold hover:opacity-90 transition-all shadow-[0_2px_10px_rgba(0,0,0,0.1)]"
									>
										Try Online Tool
										<ArrowRight className="h-3.5 w-3.5" />
									</Link>
								)}
							</div>
						</div>
					</div>
				</section>

				{/* Documentation Grid */}
				<section className="container mx-auto max-w-5xl px-4 py-12 md:py-16">
					<div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
						{/* Left Column: Docs & Details */}
						<div className="lg:col-span-2 space-y-10">
							<div className="space-y-4">
								<h2 className="text-xl md:text-2xl font-extrabold tracking-tight">Overview</h2>
								<p className="text-sm md:text-base text-muted-foreground leading-relaxed">
									{pkg.detailedDesc}
								</p>
							</div>

							{/* Installation */}
							<div className="space-y-4">
								<div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-foreground">
									<Terminal className="h-4 w-4 text-primary" />
									<span>Installation</span>
								</div>
								<pre className="p-4 rounded-2xl border border-border/40 bg-muted/40 font-mono text-xs overflow-x-auto text-foreground leading-relaxed">
									{pkg.installCmd}
								</pre>
							</div>

							{/* Quick Start */}
							<div className="space-y-4">
								<div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-foreground">
									<Code2 className="h-4 w-4 text-primary" />
									<span>Quick Start (ESM)</span>
								</div>
								<pre className="p-4 rounded-2xl border border-border/40 bg-muted/40 font-mono text-xs overflow-x-auto text-foreground leading-relaxed">
									{pkg.usage}
								</pre>
							</div>

							{/* API Reference */}
							<div className="space-y-4">
								<div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-foreground">
									<BookOpen className="h-4 w-4 text-primary" />
									<span>API Reference</span>
								</div>
								<div className="border border-border/40 rounded-2xl overflow-hidden divide-y divide-border/10 bg-card/10">
									{pkg.api.map((method: any, idx: number) => (
										<div key={idx} className="p-4 space-y-1.5 hover:bg-muted/5 transition-colors">
											<code className="text-xs font-bold text-primary block break-words">
												{method.name}
											</code>
											<p className="text-xs text-muted-foreground leading-relaxed">
												{method.desc}
											</p>
										</div>
									))}
								</div>
							</div>

							{/* CDN / Import */}
							{slug !== "cli" && slug !== "sopkit" ? (
								<div className="space-y-4">
									<div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-foreground">
										<Code2 className="h-4 w-4 text-primary" />
										<span>CDN / Browser (no build step)</span>
									</div>
									<pre className="p-4 rounded-2xl border border-border/40 bg-muted/40 font-mono text-xs overflow-x-auto text-foreground leading-relaxed">
										{`<script type="module">\n  import { /* ... */ } from "https://cdn.jsdelivr.net/npm/${pkg.name}@${pkg.version}/+esm";\n</script>`}
									</pre>
									<div className="flex flex-wrap gap-2.5 text-[11px] font-medium items-center text-muted-foreground">
										<a href={`https://cdn.jsdelivr.net/npm/${pkg.name}@${pkg.version}/+esm`} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 hover:text-foreground transition-colors">
											jsDelivr <ExternalLink className="h-2.5 w-2.5" />
										</a>
										<span className="text-border/40">•</span>
										<a href={`https://unpkg.com/${pkg.name}@${pkg.version}/dist/index.js`} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 hover:text-foreground transition-colors">
											unpkg <ExternalLink className="h-2.5 w-2.5" />
										</a>
										<span className="text-border/40">•</span>
										<a href={`https://esm.sh/${pkg.name}@${pkg.version}`} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 hover:text-foreground transition-colors">
											esm.sh <ExternalLink className="h-2.5 w-2.5" />
										</a>
									</div>
								</div>
							) : (
								<div className="space-y-4">
									<div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-foreground">
										<Terminal className="h-4 w-4 text-primary" />
										<span>Run it</span>
									</div>
									<p className="text-sm text-muted-foreground leading-relaxed">
										This is a terminal application, so CDN/browser usage does not apply.
										Run it with <code className="font-mono text-xs">npx {pkg.name}</code> or install it globally.
										For browser use, pick an individual library from the{" "}
										<Link href="/packages" className="text-primary hover:underline font-semibold">packages index</Link>.
									</p>
								</div>
							)}
						</div>

						{/* Right Column: Rival Comparison Box */}
						<div className="space-y-6">
							<div className="p-6 rounded-3xl border border-border/40 bg-card/20 backdrop-blur-sm shadow-[0_8px_30px_rgba(0,0,0,0.02)] space-y-6">
								<div className="flex items-center gap-2">
									<Cpu className="h-5 w-5 text-primary" />
									<h3 className="text-sm font-bold uppercase tracking-wider text-foreground">
										{pkg.rivals.title}
									</h3>
								</div>

								<div className="space-y-4">
									<p className="text-xs text-muted-foreground leading-relaxed">
										How <strong>{pkg.name}</strong> compares against the typical industry standard (<strong>{pkg.rivals.legacyName}</strong>):
									</p>

									<div className="divide-y divide-border/10 space-y-3">
										{pkg.rivals.reasons.map((reason: any, idx: number) => (
											<div key={idx} className="pt-3 space-y-1 text-xs">
												<div className="font-semibold text-muted-foreground">{reason.metric}</div>
												<div className="flex justify-between items-center gap-4 mt-1">
													<span className="text-primary font-bold">{reason.ours}</span>
													<span className="text-muted-foreground/60 line-through">{reason.legacy}</span>
												</div>
											</div>
										))}
									</div>
								</div>
							</div>

							<div className="p-6 rounded-3xl border border-border/40 bg-primary/5 space-y-4">
								<div className="flex items-center gap-2">
									<ChevronRight className="h-5 w-5 text-primary animate-pulse" />
									<h4 className="text-xs font-bold uppercase tracking-wider text-foreground">
										SopKit Guarantee
									</h4>
								</div>
								<p className="text-xs text-muted-foreground leading-relaxed">
									All libraries in the SopKit ecosystem are guaranteed to have <strong>zero server calls</strong>, <strong>zero analytical trackers</strong>, and <strong>browser-based privacy-first execution</strong>.
								</p>
							</div>
						</div>
					</div>
				</section>
			</div>
		</div>
	);
}
