/**
 * @file src/features/search/engine.ts
 * @description Server/test search wrapper backed by tools.json.
 * Client components should import `@/features/search/matcher` + `/search-index.json`
 * so `tools.json` never enters client JS bundles.
 */

import toolsData from "@/constants/tools.json";
import { searchToolsInPool, type SearchableTool, type SearchResult } from "./matcher";

export type { SearchResult, SearchableTool };

const SKIP_CATEGORIES = new Set(["others", "company", "content", "blog"]);

const SERVER_SEARCH_TOOLS: SearchableTool[] = Object.entries(toolsData.categories || {}).flatMap(
	([catKey, category]: [string, any]) => {
		if (SKIP_CATEGORIES.has(catKey)) return [];
		return (category?.tools || []).map((tool: any) => ({
			id: tool.id,
			name: tool.name,
			description: tool.description || "",
			route: tool.route || `/${tool.id}`,
			category: tool.category || category.slug || catKey,
			categoryName: category?.name || catKey,
			popular: Boolean(tool.popular),
			keywords: Array.isArray(tool.keywords) ? tool.keywords : [],
			executionType: tool.executionType,
			isClientOnly: tool.isClientOnly,
		}));
	},
);

export function searchTools(
	query: string,
	limit: number = 20,
	category?: string,
): SearchResult[] {
	return searchToolsInPool(query, SERVER_SEARCH_TOOLS, { limit, category });
}
