#!/usr/bin/env node
/**
 * Generates slim public/search-index.json from src/constants/tools.json
 * so global Cmd+K search and client discovery views search every tool
 * without pulling full tools.json into JS bundles.
 */
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const scriptDir = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(scriptDir, "..");
const toolsJsonPath = path.join(rootDir, "src", "constants", "tools.json");
const publicDir = path.join(rootDir, "public");
const outputPath = path.join(publicDir, "search-index.json");

const NON_TOOL_CATEGORIES = new Set(["others", "company", "content", "blog"]);
const HUB_IDS = new Set([
	"image-tools",
	"pdf-tools",
	"video-tools",
	"audio-tools",
	"other-tools",
	"text-tools",
	"seotoolkit",
]);

const CATEGORY_META = {
	image: { route: "/image-tools", accent: "var(--cat-blue)" },
	pdf: { route: "/pdf-tools", accent: "var(--cat-coral)" },
	data: { route: "/data-tools", accent: "var(--cat-acid)" },
	developer: { route: "/developer-tools", accent: "var(--cat-lavender)" },
	text: { route: "/text-tools", accent: "var(--cat-yellow)" },
	design: { route: "/design-tools", accent: "var(--cat-pink)" },
	files: { route: "/file-tools", accent: "var(--cat-mint)" },
	security: { route: "/security-tools", accent: "var(--cat-cyan)" },
	"privacy-tools": { route: "/privacy-tools", accent: "var(--cat-cyan)" },
	utilities: { route: "/other-tools", accent: "var(--cat-orange)" },
	calculators: { route: "/calculators", accent: "var(--cat-orange)" },
	business: { route: "/business-tools", accent: "var(--cat-orange)" },
	social: { route: "/social-media-tools", accent: "var(--cat-pink)" },
	seo: { route: "/seo-tools", accent: "var(--cat-lavender)" },
	audio: { route: "/audio-tools", accent: "var(--cat-blue)" },
	video: { route: "/video-tools", accent: "var(--cat-coral)" },
	"ai-tools": { route: "/ai-tools", accent: "var(--cat-lavender)" },
	generators: { route: "/generators", accent: "var(--cat-yellow)" },
	extraction: { route: "/extraction-tools", accent: "var(--cat-acid)" },
	"exam-tools": { route: "/exam-tools", accent: "var(--cat-orange)" },
	health: { route: "/health", accent: "var(--cat-mint)" },
	youtube: { route: "/youtube-tools", accent: "var(--cat-coral)" },
};

const EXTRA_KEYWORDS = {
	"timestamp-converter": ["unix", "epoch", "date", "iso 8601"],
	"pdf-merger": ["combine pdf", "join pdf", "pdf merge"],
	"pdf-splitter": ["cut pdf", "extract pdf", "pdf split"],
	"image-compressor": ["shrink photo", "reduce kb", "optimize image", "mozjpeg"],
	"image-converter": ["avif", "webp", "heic", "png", "jpg"],
	"text-compare": ["diff", "diff checker", "compare text"],
	"zip-studio": ["zip", "unzip", "archive", "zip browser", "zip extractor"],
	"file-inspector": ["hex", "magic bytes", "mime", "pe", "elf"],
	"aes-encrypt": ["aes-gcm", "encrypt text", "pbkdf2", "decrypt"],
	"number-base-converter": ["hex", "binary", "octal", "decimal", "bigint"],
	"unit-converter": ["length", "weight", "temperature", "bytes", "speed"],
};

const registry = JSON.parse(readFileSync(toolsJsonPath, "utf8"));
const categories = [];
const tools = [];

for (const [catKey, category] of Object.entries(registry.categories || {})) {
	if (NON_TOOL_CATEGORIES.has(catKey)) continue;
	const items = (category?.tools || []).filter((t) => !HUB_IDS.has(t.id));
	if (!items.length) continue;

	const meta = CATEGORY_META[catKey] || { route: `/${category.slug || catKey}`, accent: "var(--cat-yellow)" };
	categories.push({
		id: catKey,
		slug: category.slug || catKey,
		name: category.name || catKey,
		route: meta.route,
		count: items.length,
		accent: meta.accent,
	});

	for (const tool of items) {
		const kw = new Set([...(Array.isArray(tool.keywords) ? tool.keywords : []), ...(EXTRA_KEYWORDS[tool.id] || [])]);
		tools.push({
			id: tool.id,
			name: tool.name,
			description: tool.description || "",
			route: tool.route || `/${tool.id}`,
			category: category.slug || catKey,
			categoryName: category.name || catKey,
			popular: Boolean(tool.popular),
			...(kw.size ? { keywords: [...kw] } : {}),
			...(tool.executionType ? { executionType: tool.executionType } : {}),
		});
	}
}

const payload = {
	generatedAt: new Date().toISOString(),
	totalTools: tools.length,
	categories,
	tools,
};

mkdirSync(publicDir, { recursive: true });
writeFileSync(outputPath, JSON.stringify(payload));
console.log(`Generated public/search-index.json (${tools.length} tools across ${categories.length} categories)`);
