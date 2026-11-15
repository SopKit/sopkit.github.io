import { Button } from "@astryxdesign/core/Button";
import { EmptyState } from "@astryxdesign/core/EmptyState";
import { HStack } from "@astryxdesign/core/Stack";
import { STATIC_ROUTES } from "@/constants/routes";
import { pageHref } from "@/seo/canonical";
import { HUB_CATEGORIES } from "@/components/layout/site-nav";
import { LegacyEmbedRedirect } from "@/components/layout/LegacyEmbedRedirect";
import { SearchButton } from "@/components/layout/SiteActions";
import { PageMain, PageSection, ToolCardGrid } from "@/components/layout/PageBlocks";

export interface NotFoundSuggestedTool {
	id: string;
	name: string;
	route: string;
	description?: string;
}

// Body of the 404 page. Server-rendered so the page has its <h1> and links in
// the static HTML; the only client code is the legacy embed URL rewrite. The
// suggested tools arrive as a serializable prop from src/app/not-found.tsx,
// so this module never imports the tool registry.
export default function NotFoundView({
	suggestedTools = [],
}: {
	suggestedTools?: NotFoundSuggestedTool[];
}) {
	return (
		<PageMain size="lg">
			<LegacyEmbedRedirect />
			<EmptyState
				headingLevel={1}
				title="Page not found"
				description="The page you were looking for does not exist or has moved. Try searching, or start from one of the pages below."
				actions={
					<HStack gap={2} wrap="wrap" hAlign="center">
						<SearchButton variant="primary" label="Search tools" />
						<Button label="Go to the homepage" variant="secondary" href={pageHref(STATIC_ROUTES.HOME)} />
						<Button label="Browse all tools" variant="ghost" href={pageHref(STATIC_ROUTES.TOOLS)} />
					</HStack>
				}
			/>

			{suggestedTools.length > 0 ? (
				<PageSection title="Popular tools">
					<ToolCardGrid tools={suggestedTools.slice(0, 6)} />
				</PageSection>
			) : null}

			<PageSection title="Browse by category">
				<ToolCardGrid
					tools={HUB_CATEGORIES.slice(0, 6).map((category) => ({
						id: category.key,
						name: category.name,
						route: category.href,
						description: category.blurb,
					}))}
				/>
			</PageSection>
		</PageMain>
	);
}
