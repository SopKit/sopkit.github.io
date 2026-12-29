import { getSeoOpportunityBySlug } from "@/data/seo-opportunities";
import { getToolById } from "@/lib/tools";

export interface HubPick {
	id: string;
	name: string;
	route: string;
	description?: string;
}

/**
 * Tools for one group of a hub page, in the order given. An id may also be the
 * slug of a standalone page from `seo-opportunities.ts`. Unknown ids are left out.
 */
export function pickTools(ids: string[]): HubPick[] {
	return ids.flatMap((id) => {
		const tool = getToolById(id);
		if (tool) return [{ id: tool.id, name: tool.name, route: tool.route, description: tool.description }];
		const page = getSeoOpportunityBySlug(id);
		return page?.standalone ? [{ id: page.slug, name: page.h1, route: page.route, description: page.metaDescription }] : [];
	});
}
