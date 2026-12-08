/**
 * Server-rendered A–Z directory of every listable tool, grouped by category.
 * Used by /tools and /online-tools. Server only: it reads the registry at
 * build time and renders plain links, so no catalog is shipped as props.
 */
import { Token } from "@astryxdesign/core/Token";
import { HStack } from "@astryxdesign/core/Stack";
import { categories as registryCategories, type Tool } from "@/lib/tools";
import { getMonetizationDecision } from "@/data/monetization";
import { HUB_CATEGORIES } from "@/components/layout/site-nav";
import { PageSection, ToolLinkList, type ToolCardItem } from "@/components/layout/PageBlocks";

// Registry groups that hold site pages rather than tools ("others" holds
// about, contact, search, new-tools and hub links).
const NON_TOOL_CATEGORY_KEYS = new Set(["company", "content", "blog", "others"]);
const HUB_ROUTE = /^\/[a-z-]+-tools$/;

export interface DirectoryCategory {
	key: string;
	name: string;
	description?: string;
	hubHref?: string;
	tools: ToolCardItem[];
}

function isListable(tool: Tool, categoryKey: string): boolean {
	if (HUB_ROUTE.test(tool.route) || HUB_CATEGORIES.some((c) => c.href === tool.route)) return false;
	// Same rule the video hub applies: tools the monetization rules mark
	// non-indexable stay reachable from their own hub but are not promoted
	// from site-wide listings.
	return getMonetizationDecision({ slug: tool.id, category: tool.category || categoryKey }).indexable;
}

export function getDirectoryCategories(): DirectoryCategory[] {
	return Object.entries(registryCategories)
		.filter(([key]) => !NON_TOOL_CATEGORY_KEYS.has(key))
		.map(([key, category]) => {
			const hub = HUB_CATEGORIES.find((c) => c.key === key);
			const tools = (category.tools || [])
				.filter((tool) => isListable(tool, key))
				.map(({ id, name, route }) => ({ id, name, route }))
				.sort((a, b) => a.name.localeCompare(b.name));
			return {
				key,
				name: hub?.name ?? category.name,
				description: hub?.blurb ?? category.description,
				hubHref: hub?.href,
				tools,
			};
		})
		.filter((category) => category.tools.length > 0)
		.sort((a, b) => {
			const ia = HUB_CATEGORIES.findIndex((c) => c.key === a.key);
			const ib = HUB_CATEGORIES.findIndex((c) => c.key === b.key);
			return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib);
		});
}

export function ToolDirectory({ categories }: { categories: DirectoryCategory[] }) {
	return (
		<>
			<nav aria-label="Jump to a category">
				<HStack gap={2} wrap="wrap">
					{categories.map((category) => (
						<Token
							key={category.key}
							label={`${category.name} (${category.tools.length})`}
							href={`#cat-${category.key}`}
						/>
					))}
				</HStack>
			</nav>
			{categories.map((category) => (
				<PageSection
					key={category.key}
					id={`cat-${category.key}`}
					title={`${category.name} (${category.tools.length})`}
					description={category.description}
					action={category.hubHref ? { label: `${category.name} hub`, href: category.hubHref } : undefined}
				>
					<ToolLinkList tools={category.tools} />
				</PageSection>
			))}
		</>
	);
}
