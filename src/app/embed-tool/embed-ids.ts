/** A tool as the embed page needs it. */
export interface EmbedToolRecord {
	id: string;
	route: string;
}

/** Ids that changed without a page of the same name, so no redirect mentions them. */
const RENAMED_IDS: Record<string, string> = {
	"image-to-base64-converter": "image-to-base64",
	"svg-to-jpg-converter": "svg-to-png-converter",
	"terms-and-condition-generator": "terms-and-conditions-generator",
};

const trimSlashes = (route: string): string => route.replace(/^\/+|\/+$/g, "");

/**
 * Old tool id to the id of the tool that replaced it. Embeds sit on other
 * people's sites with the id they were copied with, so a merged tool has to
 * keep working there. The source is the redirect list that already sends the
 * old page to the new one (src/seo/redirects/tools.json).
 */
export function getRetiredToolIds(
	tools: EmbedToolRecord[],
	redirects: { from: string; to: string }[],
): Record<string, string> {
	const idByRoute = new Map(tools.map((tool) => [trimSlashes(tool.route), tool.id]));
	const known = new Set(tools.map((tool) => tool.id));
	const target = new Map(redirects.map(({ from, to }) => [trimSlashes(from), trimSlashes(to)]));
	const retired: Record<string, string> = {};
	for (const [from, first] of target) {
		if (known.has(from) || idByRoute.has(from)) continue;
		let route = first;
		for (let hops = 0; hops < 5 && !idByRoute.has(route); hops += 1) route = target.get(route) ?? route;
		const id = idByRoute.get(route);
		if (id) retired[from] = id;
	}
	for (const [from, id] of Object.entries(RENAMED_IDS)) {
		if (known.has(id) && !known.has(from)) retired[from] = id;
	}
	return retired;
}

/** Finds the tool for the id in an embed address: a current id, a route or a retired id. */
export function findEmbedTool(
	requestedId: string,
	tools: EmbedToolRecord[],
	retiredIds: Record<string, string>,
): EmbedToolRecord | undefined {
	const wanted = trimSlashes(requestedId);
	const find = (id: string) => tools.find((tool) => tool.id === id || trimSlashes(tool.route) === id);
	return find(wanted) ?? (Object.prototype.hasOwnProperty.call(retiredIds, wanted) ? find(retiredIds[wanted]) : undefined);
}
