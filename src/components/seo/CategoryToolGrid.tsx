import { Heading } from "@astryxdesign/core/Heading";
import { Text } from "@astryxdesign/core/Text";
import { VStack } from "@astryxdesign/core/Stack";
import { getAllToolsByCategory } from "@/lib/tools";
import { ToolCardGrid } from "@/components/layout/PageBlocks";
import { toToolCardItems } from "@/components/layout/tool-card-items";

type Props = {
	/** Registry category key or slug accepted by getAllToolsByCategory. */
	categorySlug: string;
	/** Visible heading, e.g. "All image tools". */
	heading: string;
	/** Optional one-line intro under the heading. */
	intro?: string;
};

const HUB_ROUTE = /^\/[a-z-]+-tools$/;

/**
 * Full linked list of every tool in a category, for hub pages whose pillar
 * content only hand-picks a few tools. Without this, the remaining tools in
 * the category have no internal link from their own hub (orphans). Uses the
 * same Astryx card grid as src/components/seo/HubPage.tsx.
 */
export default function CategoryToolGrid({ categorySlug, heading, intro }: Props) {
	// The registry files each hub under its own category; list tools only.
	const tools = getAllToolsByCategory(categorySlug).filter((tool) => !HUB_ROUTE.test(tool.route));
	if (tools.length === 0) return null;
	const headingId = `all-${categorySlug}-tools`;

	return (
		<section aria-labelledby={headingId}>
			<VStack gap={5} paddingBlockStart={8}>
				<VStack gap={1}>
					<Heading level={2} id={headingId}>
						{heading} ({tools.length})
					</Heading>
					{intro ? (
						<Text as="p" color="secondary">
							{intro}
						</Text>
					) : null}
				</VStack>
				<ToolCardGrid tools={toToolCardItems(tools)} minWidth={240} />
			</VStack>
		</section>
	);
}
