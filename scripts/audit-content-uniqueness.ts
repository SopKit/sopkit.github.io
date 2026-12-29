// Measures how much of each tool page's prose is shared with other pages and
// writes src/data/content-uniqueness.json, which the site reads through
// src/data/content-curation.ts to decide whether a page's article, features,
// steps and FAQs are distinct enough to render, to mark up as FAQPage and to
// offer to search engines.
//
// Method (scripts/content-uniqueness-core.ts): one document per
// MANUAL_TOOL_CONTENT id and one per seoOpportunities slug; an opportunity whose
// slug equals a tool id becomes a second block of that tool's document because
// the page renders both. The tool's own name, id, route, key words and all
// numbers are replaced by placeholders, the rest is split into 6-word shingles,
// and a shingle that appears in more than one document is "shared". The template
// texts in src/data/ported-manual-content-extra.json stay in the comparison
// after a page has been rewritten, so the last pages that use them still fail.
// A document is curated when the shared ratio of its worst block is below
// THRESHOLD and it has at least MIN_WORDS words.
//
// Usage: bun run audit:content   (or: tsx scripts/audit-content-uniqueness.ts)
//   --out <file>   write the report somewhere else and leave the site's file alone

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { MANUAL_TOOL_CONTENT } from "../src/data/generated-manual-content";
import templateContent from "../src/data/ported-manual-content-extra.json";
import { seoOpportunities } from "../src/data/seo-opportunities";
import type { ManualToolContent } from "../src/data/tool-manual-content";
import { MIN_WORDS, THRESHOLD, computeStats, isCurated, type DocStats, type UniquenessDoc } from "./content-uniqueness-core";

const scriptDir = path.dirname(fileURLToPath(import.meta.url));
const REPORT_PATH = path.join(scriptDir, "..", "src", "data", "content-uniqueness.json");
const REGISTRY_PATH = path.join(scriptDir, "..", "src", "constants", "tools.json");

const outIndex = process.argv.indexOf("--out");
if (outIndex !== -1 && !process.argv[outIndex + 1]) throw new Error("--out needs a file path");
const OUTPUT_PATH = outIndex === -1 ? REPORT_PATH : path.resolve(process.argv[outIndex + 1]);

interface RegistryTool {
	id: string;
	name: string;
	route: string;
}

interface UniquenessReport {
	generated: string;
	threshold: number;
	minWords: number;
	curated: string[];
	stats: Record<string, DocStats>;
}

// Manual content can outlive a tool that was removed from the registry. Such
// entries are skipped (and counted) so every curated id resolves to a page.
function loadRegistry(): Map<string, RegistryTool> {
	const registry = JSON.parse(fs.readFileSync(REGISTRY_PATH, "utf8")) as {
		categories?: Record<string, { tools?: RegistryTool[] }>;
	};
	const tools = Object.values(registry.categories ?? {}).flatMap((category) => category.tools ?? []);
	return new Map(tools.map((tool) => [tool.id, tool]));
}

// The registry name can change after a text was written; the text then still
// carries the old one ("Using Dice Roller & Coin Flip" for "Dice Roller").
function namesOf(manual: ManualToolContent, tool?: RegistryTool): string[] {
	const written = /^(?:using|how to use)\s+(?:the\s+)?(.+)$/i.exec(manual.howToUse?.name?.trim() ?? "")?.[1];
	return [tool?.name, written].filter((name): name is string => Boolean(name));
}

function manualText(manual: ManualToolContent): string {
	return [
		manual.whatItIs ?? "",
		...(manual.features ?? []),
		...(manual.howToUse?.steps ?? []).map((step) => `${step.name} ${step.text}`),
		...(manual.faqs ?? []).map((faq) => `${faq.question} ${faq.answer}`),
	]
		.filter(Boolean)
		.join(" ");
}

function collectDocuments(registry: Map<string, RegistryTool>): Map<string, UniquenessDoc> {
	const docs = new Map<string, UniquenessDoc>();
	let skipped = 0;

	for (const [id, manual] of Object.entries(MANUAL_TOOL_CONTENT)) {
		const tool = registry.get(id);
		if (!tool) {
			skipped++;
			continue;
		}
		docs.set(id, { id, names: namesOf(manual, tool), routes: [tool.route], blocks: [manualText(manual)] });
	}

	if (skipped) console.warn(`Skipped ${skipped} manual entries whose tool is not in src/constants/tools.json`);

	for (const opportunity of seoOpportunities) {
		const text = [
			opportunity.intro,
			opportunity.intent,
			...opportunity.steps,
			...opportunity.useCases,
			...opportunity.commonProblems,
			...opportunity.faqs.map((faq) => `${faq.question} ${faq.answer}`),
		]
			.filter(Boolean)
			.join(" ");
		const existing = docs.get(opportunity.slug);
		if (existing) {
			existing.names?.push(opportunity.h1);
			existing.blocks.push(text);
		} else {
			docs.set(opportunity.slug, {
				id: opportunity.slug,
				names: [opportunity.h1],
				routes: [opportunity.route],
				blocks: [text],
			});
		}
	}

	return docs;
}

function templateDocuments(registry: Map<string, RegistryTool>): UniquenessDoc[] {
	return Object.entries(templateContent as Record<string, ManualToolContent>).map(([id, manual]) => ({
		id,
		names: namesOf(manual, registry.get(id)),
		routes: [registry.get(id)?.route ?? `/${id}`],
		blocks: [manualText(manual)],
	}));
}

function previousCurated(): Set<string> {
	if (!fs.existsSync(REPORT_PATH)) return new Set();
	return new Set((JSON.parse(fs.readFileSync(REPORT_PATH, "utf8")) as UniquenessReport).curated);
}

function printChange(label: string, ids: string[]): void {
	console.log(`${label}: ${ids.length}${ids.length ? `\n  ${ids.join(" ")}` : ""}`);
}

function main(): void {
	const registry = loadRegistry();
	const docs = collectDocuments(registry);
	const stats = computeStats([...docs.values()], templateDocuments(registry));
	const curated = Object.keys(stats)
		.filter((id) => isCurated(stats[id]))
		.sort();
	const before = previousCurated();

	const report: UniquenessReport = {
		generated: new Date().toISOString(),
		threshold: THRESHOLD,
		minWords: MIN_WORDS,
		curated,
		stats,
	};

	fs.writeFileSync(OUTPUT_PATH, `${JSON.stringify(report, null, "\t")}\n`);

	const after = new Set(curated);
	const manualIds = new Set(Object.keys(MANUAL_TOOL_CONTENT).filter((id) => registry.has(id)));
	const opportunityIds = new Set(seoOpportunities.map((o) => o.slug));
	const curatedTools = curated.filter((id) => manualIds.has(id)).length;
	const curatedOpportunities = curated.filter((id) => opportunityIds.has(id)).length;

	console.log(`Wrote ${path.relative(process.cwd(), OUTPUT_PATH)}`);
	console.log(`Documents: ${docs.size} (tools ${manualIds.size}, opportunities ${opportunityIds.size})`);
	console.log(`Curated: ${curated.length} total; ${curatedTools}/${manualIds.size} tools, ${curatedOpportunities}/${opportunityIds.size} opportunities`);
	console.log(`Rule: shared < ${THRESHOLD} and words >= ${MIN_WORDS}`);
	printChange("Newly curated since the last report", curated.filter((id) => !before.has(id)));
	printChange("No longer curated", [...before].filter((id) => !after.has(id)).sort());
}

main();
