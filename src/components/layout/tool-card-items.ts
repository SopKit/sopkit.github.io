/**
 * Slim card data shared by server pages and the client PageBlocks module.
 * Plain module (no "use client") so server components can call the helper.
 */
/** Slim, serializable tool shape used by every listing. */
export interface ToolCardItem {
	id: string;
	name: string;
	route: string;
	description?: string;
	/** Optional short meta line, e.g. a category name or an update date. */
	meta?: string;
	/** Optional badge next to the title, e.g. a tool count. */
	badge?: string;
}

export function toToolCardItems(
	tools: ReadonlyArray<{ id: string; name: string; route: string; description?: string }>,
): ToolCardItem[] {
	return tools.map(({ id, name, route, description }) => ({ id, name, route, description }));
}
