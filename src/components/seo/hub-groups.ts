import type { HubToolGroup } from "@/components/seo/HubPage";

type HubTool = HubToolGroup["tools"][number];

/** A group on a hub page. Tools are named by route; a `routes` entry that ends in "/" takes everything below it. */
export type HubGroupPlan = { heading: string; blurb: string; routes: string[] };

/** Sorts the tools of a category into the planned groups. Tools that no group names go to a last group, so none is lost. */
export function groupHubTools(tools: HubTool[], plan: HubGroupPlan[], restHeading: string): HubToolGroup[] {
	const left = new Map(tools.map((tool) => [tool.route, tool]));
	const take = (route: string) => {
		const found = route.endsWith("/") ? [...left.values()].filter((tool) => tool.route.startsWith(route)) : [left.get(route) ?? []].flat();
		found.forEach((tool) => left.delete(tool.route));
		return found;
	};
	const groups = plan.map(({ heading, blurb, routes }) => ({ heading, blurb, tools: routes.flatMap(take) }));
	return [...groups, { heading: restHeading, tools: [...left.values()] }];
}
