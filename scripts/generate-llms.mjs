#!/usr/bin/env node
/**
 * Regenerate public/llms.txt and public/llms-full.txt from src/constants/tools.json.
 * Produces AI-crawler-friendly indexes for Generative Engine Optimization (GEO).
 *
 * Usage: node scripts/generate-llms.mjs
 */

import { readFileSync, writeFileSync } from "fs";

const BASE = JSON.parse(readFileSync("src/constants/site.json", "utf8")).siteUrl;
const json = JSON.parse(readFileSync("src/constants/tools.json", "utf8"));
const categories = json.categories || {};
const cats = Object.values(categories);

// Only tools whose prose passed the uniqueness audit (bun run audit:content)
// get a link to their markdown companion; everything else is listed with its
// description alone so the index never repeats templated text.
const uniqueness = JSON.parse(readFileSync("src/data/content-uniqueness.json", "utf8"));
const curatedIds = new Set(uniqueness.curated || []);

// Pages are served with a trailing slash (next.config trailingSlash: true);
// linking the slash form avoids a 301 hop for every URL in the index.
const page = (path) => {
	if (!path || path === "/") return `${BASE}/`;
	return `${BASE}${path.endsWith("/") ? path : `${path}/`}`;
};

const clean = (s) =>
	s
		.replace(/\s+/g, " ")
		.replace(/[<>]/g, "")
		.trim();

const HUB_MAP = {
	"image-tools": "/image-tools",
	"pdf-tools": "/pdf-tools",
	"video-tools": "/video-tools",
	"audio-tools": "/audio-tools",
	"text-tools": "/text-tools",
	"seo-tools": "/seo-tools",
	"developer-tools": "/developer-tools",
	"utility-tools": "/other-tools",
	"other-tools": "/other-tools",
	generators: "/generators",
	"youtube-tools": "/youtube-tools",
	"ai-tools": "/ai-tools",
	calculators: "/calculators",
	"exam-tools": "/exam-tools",
	"extraction-tools": "/extraction-tools",
	"privacy-tools": "/privacy-tools",
	"security-tools": "/security-tools",
	"data-tools": "/data-tools",
	"design-tools": "/design-tools",
	"file-tools": "/file-tools",
	"business-tools": "/business-tools",
	"social-media-tools": "/social-media-tools",
	health: "/health",
	guides: "/tool-guides",
};

// -----------------------------------------------------------------------------
// 1. Generate public/llms.txt (Standard summary list)
// -----------------------------------------------------------------------------
const llmsSummaryLines = [];
llmsSummaryLines.push("# SopKit");
llmsSummaryLines.push("");
llmsSummaryLines.push(
	"> SopKit is a free online toolkit with browser-based tools for image, PDF, video, audio, text, SEO, and developer workflows. No signup required. Privacy-first — most tools process data locally in the browser.",
);
llmsSummaryLines.push("");
llmsSummaryLines.push(`Canonical: ${BASE}/`);
llmsSummaryLines.push(`Sitemap: ${BASE}/sitemap.xml`);
llmsSummaryLines.push(`RSS: ${BASE}/feed.xml`);
llmsSummaryLines.push("");
llmsSummaryLines.push("## What is SopKit?");
llmsSummaryLines.push("");
llmsSummaryLines.push(
	"SopKit is a comprehensive collection of free online utilities for creators, developers, students, and professionals. All tools run in the browser without account creation or software installation. Files processed client-side never leave the device.",
);
llmsSummaryLines.push("");
llmsSummaryLines.push("## Category hubs");
llmsSummaryLines.push("");
for (const [key, c] of Object.entries(categories)) {
	if (!c.tools || c.tools.length === 0) continue;
	const hub = HUB_MAP[c.slug] || HUB_MAP[key];
	if (!hub) continue;
	llmsSummaryLines.push(`- [${c.name}](${page(hub)}) - ${clean(c.description || "")}`);
}
llmsSummaryLines.push("");
llmsSummaryLines.push("## Tools by category");
llmsSummaryLines.push("");

for (const c of cats) {
	llmsSummaryLines.push(`### ${c.name}`);
	llmsSummaryLines.push("");
	const tools = c.tools || [];
	for (const t of tools) {
		const route = t.route || "";
		const url = page(route);
		const desc = clean(t.description || t.seoDescription || "");
		llmsSummaryLines.push(`- [${t.name}](${url}) - ${desc}`);
	}
	llmsSummaryLines.push("");
}

const outDir = process.env.OUT_DIR || "public";
writeFileSync(`${outDir}/llms.txt`, llmsSummaryLines.join("\n"));
console.log(`✓ Wrote ${outDir}/llms.txt`);

// -----------------------------------------------------------------------------
// 2. Generate public/llms-full.txt (Full detail for deep context reasoning)
// -----------------------------------------------------------------------------
const llmsFullLines = [];
llmsFullLines.push("# SopKit — Detailed capabilities index");
llmsFullLines.push("");
llmsFullLines.push(
	"> SopKit is a privacy-first web utility platform. Most utilities (image processing, PDF manipulation, developer converters, formatting, and calculators) run client-side inside the user's browser sandbox using standard Web APIs, Canvas, and WebAssembly. No user files are saved to remote databases.",
);
llmsFullLines.push("");
llmsFullLines.push(`Canonical Base URL: ${BASE}`);
llmsFullLines.push(`LLMs Index: ${BASE}/llms.txt`);
llmsFullLines.push(`Agent Policy: ${BASE}/ai.txt`);
llmsFullLines.push(`Sitemap: ${BASE}/sitemap.xml`);
llmsFullLines.push(`RSS: ${BASE}/feed.xml`);
llmsFullLines.push("");
llmsFullLines.push("## Core Architecture & Security Model");
llmsFullLines.push("");
llmsFullLines.push("- **Browser-First sandboxed execution**: Utilizes client-side WebAssembly, Canvas, and DOM APIs where applicable. Files remain in local browser memory.");
llmsFullLines.push("- **Transparent processing notices**: Every tool explicitly discloses its execution model (client-side vs external service) in a visible badge on the tool page.");
llmsFullLines.push("- **Zero account requirement**: Core utilities operate without login, registration, or tracking cookies.");
llmsFullLines.push("");
llmsFullLines.push("## Full Tools Catalog & Niche Search Intents");
llmsFullLines.push("");

for (const c of cats) {
	llmsFullLines.push(`### ${c.name} Tools`);
	llmsFullLines.push("");
	const tools = c.tools || [];
	for (const t of tools) {
		const route = t.route || "";
		const url = page(route);
		const desc = clean(t.description || t.seoDescription || "");
		llmsFullLines.push(`#### [${t.name}](${url})`);
		llmsFullLines.push(`- **Description**: ${desc}`);
		if (curatedIds.has(t.id)) {
			llmsFullLines.push(`- **Markdown Representation**: ${BASE}/tool-markdown/${t.id}.md`);
		}
		llmsFullLines.push("");
	}
	llmsFullLines.push("");
}

writeFileSync(`${outDir}/llms-full.txt`, llmsFullLines.join("\n"));
console.log(`✓ Wrote ${outDir}/llms-full.txt`);

