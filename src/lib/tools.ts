import { isCuratedContent } from "@/data/content-curation";
import { getMonetizationDecision } from "@/data/monetization";
import { DIRECTED_LINKS, getClusterMates } from "@/data/related-clusters";
import relatedOverrides from "@/data/related-overrides.json";
import toolsData from "@/constants/tools.json";

export { STATIC_ROUTES } from "@/constants/routes";

export const SUPPORTED_LANGUAGES = [
	"en", "es", "fr", "de", "hi", "it", "pt", "ja", "zh", "ko", "ru", "tr", "vi", "id"
];

export interface Tool {
	id: string;
	name: string;
	description: string;
	route: string;
	category: string;
	slug?: string;
	path?: string;
	popular?: boolean;
	seoTitle?: string;
	seoDescription?: string;
	categoryKey?: string;
	categoryName?: string;
	categorySlug?: string;
	executionType?: "client" | "external" | "hybrid" | "server";
	providerName?: string;
	dataTransmissionNotice?: string;
	isCredentialSensitive?: boolean;
	// Prose fields stay optional: curated prose comes from MANUAL_TOOL_CONTENT
	// (src/data/generated-manual-content.ts) at render time, gated by the
	// content-uniqueness audit. The registry itself carries none of it.
	features?: string[];
	howTo?: {
		name?: string;
		steps?: { name: string; text: string; url?: string }[];
	};
	faqs?: { question: string; answer: string }[];
	author?: any;
	reviews?: any[];
	article?: string;
	datePublished?: string;
}

export interface SearchToolRecord {
	id: string;
	name: string;
	route: string;
	category: string;
	description?: string;
	popular?: boolean;
	executionType?: "client" | "external" | "hybrid" | "server";
}

export type ToolItem = Tool;

export interface Category {
	name: string;
	slug: string;
	icon: string;
	description: string;
	tools: Tool[];
}

export const categories = toolsData.categories as unknown as Record<string, Category>;

let cachedAllTools: Tool[] | null = null;

export function getAllTools(): Tool[] {
	if (cachedAllTools) return cachedAllTools;
	cachedAllTools = Object.entries(categories).flatMap(([catKey, cat]) => {
		const catSlug = cat?.slug || catKey;
		const catName = cat?.name || catKey;
		return (cat?.tools || []).map((t) => ({
			...t,
			category: t.category || catSlug,
			categorySlug: t.categorySlug || catSlug,
			categoryName: t.categoryName || catName,
			categoryKey: t.categoryKey || catKey,
		}));
	});
	return cachedAllTools;
}

export function getSearchToolRecords(): SearchToolRecord[] {
	return Object.entries(categories).flatMap(([catKey, cat]) => {
		const catSlug = cat?.slug || catKey;
		return (cat?.tools || []).map((t) => ({
			id: t.id,
			name: t.name,
			route: t.route,
			category: t.category || catSlug,
			description: t.description,
			popular: t.popular,
			executionType: t.id === "ai-image-generator" ? "external" : "client",
		}));
	});
}

export function getToolByRoute(route: string): Tool | undefined {
	return getAllTools().find((t) => t.route === route);
}

export function getToolById(id: string): Tool | undefined {
	return getAllTools().find((t) => t.id === id);
}

export function getAllCategories(): Category[] {
	return Object.values(categories);
}

export function getAllToolsByCategory(categorySlug: string): Tool[] {
	const category = getCategoryBySlug(categorySlug);
	return category ? category.tools : [];
}

export function getCategoryBySlug(slug: string): Category | undefined {
	// 1. Exact slug match — this is what tool-guides/[slug] passes
	// (generateStaticParams emits category.slug values), so it must win.
	const exact = getAllCategories().find((category) => category.slug === slug);
	if (exact) return exact;

	// 2. tools.json key match. Hub pages historically pass the registry key
	// (e.g. "utilities"), which differs from the slug ("utility-tools") for
	// some categories. Object.values() loses the key, so match on entries.
	const byKey = Object.entries(categories).find(([key]) => key === slug);
	if (byKey) return byKey[1] as Category;

	// 3. Slug with/without the "-tools" suffix normalised. Hub pages pass
	// bare names ("audio", "seo", "video", "youtube", "developer",
	// "extraction", "text") while the registry slug carries "-tools".
	// Both the keys and the normalised slugs are unique in the registry,
	// so this fallback cannot resolve to the wrong category; it only
	// rescues lookups that previously returned undefined and rendered an
	// empty hub grid. Unknown slugs still return undefined.
	const normalised = slug.replace(/-tools$/, "");
	return getAllCategories().find(
		(category) =>
			category.slug === `${normalised}-tools` ||
			category.slug.replace(/-tools$/, "") === normalised,
	);
}

/**
 * Returns the route for a tool by its ID.
 * If the ID is not found, returns "/" as a fallback.
 */
export function getRouteById(id: string): string {
	const tool = getToolById(id);
	return tool ? tool.route : "/";
}

const RELATED_INTENTS = ["converter", "downloader", "generator", "tester", "validator", "compressor", "calculator"];

function hasIntent(tool: Tool, intent: string): boolean {
	return tool.id.toLowerCase().includes(intent) || tool.name.toLowerCase().includes(intent);
}

/** True when the tool's page is offered to search engines (same rule as its robots tag). */
export function isIndexableTool(tool: Pick<Tool, "id" | "category">): boolean {
	return isCuratedContent(tool.id) && getMonetizationDecision({ slug: tool.id, category: tool.category }).indexable;
}

// src/data/related-overrides.json, written by scripts/build-related-overrides.mjs.
const RELATED_OVERRIDES: Record<string, string[]> = relatedOverrides;

/**
 * Related tools for a tool page, best first: the list picked by hand for this
 * tool, its directed links (these always keep a place), the rest of its
 * cluster, and then same-category tools, rotated so the list starts at the
 * tool's own neighbours instead of always the first N tools of that category.
 * The rotation is deterministic, so static export output is stable. Popular
 * tools from other categories fill the remainder. Indexable tools come before
 * others inside each step.
 */
export function getRelatedTools(tool: Tool, limit: number = 10): Tool[] {
	if (!tool) return [];

	const allTools = getAllTools();
	const sameCategory = allTools.filter((t) => t.category === tool.category);
	const selfIndex = Math.max(0, sameCategory.findIndex((t) => t.id === tool.id));
	const neighbours = [
		...sameCategory.slice(selfIndex + 1),
		...sameCategory.slice(0, selfIndex),
	].filter((t) => t.id !== tool.id);

	const toolIntent = RELATED_INTENTS.find((intent) => hasIntent(tool, intent));
	const byIntent = (list: Tool[]): Tool[] => {
		if (!toolIntent) return list;
		// Stable partition: same-intent neighbours first, order otherwise kept.
		return [...list.filter((t) => hasIntent(t, toolIntent)), ...list.filter((t) => !hasIntent(t, toolIntent))];
	};

	const byIds = (ids: readonly string[]): Tool[] => ids.flatMap((id) => allTools.find((t) => t.id === id) ?? []);
	// Indexable tools first: a link from a crawled page to a noindex tool is of
	// no use to search engines, and those tools also have the least text.
	const indexableFirst = (list: Tool[]): Tool[] => [
		...list.filter(isIndexableTool),
		...list.filter((t) => !isIndexableTool(t)),
	];

	const directed = byIds(DIRECTED_LINKS[tool.id] ?? []);
	const chosen = indexableFirst(byIds(RELATED_OVERRIDES[tool.id] ?? [])).filter((t) => !directed.includes(t));
	const reserved = Math.max(0, limit - directed.length);
	const handPicked = [
		...chosen.slice(0, reserved),
		...directed,
		...chosen.slice(reserved),
		...indexableFirst(byIds(getClusterMates(tool.id))),
	];

	const popularOthers = allTools.filter((t) => t.category !== tool.category && t.popular && t.id !== tool.id);

	const ordered = [...handPicked, ...indexableFirst(byIntent(neighbours)), ...byIntent(popularOthers)];
	return ordered.filter((t, i) => t.id !== tool.id && ordered.findIndex((o) => o.id === t.id) === i).slice(0, limit);
}
