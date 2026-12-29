import * as React from "react";
import { Card } from "@astryxdesign/core/Card";
import { Grid } from "@astryxdesign/core/Grid";
import { Heading } from "@astryxdesign/core/Heading";
import { Text } from "@astryxdesign/core/Text";
import { VStack } from "@astryxdesign/core/Stack";
import StructuredData from "@/components/shared/StructuredData";
import { buildCanonicalUrl } from "@/seo/canonical";
import { SearchButton } from "@/components/layout/SiteActions";
import {
	FaqList,
	PageIntro,
	PageMain,
	PageSection,
	ToolCardGrid,
} from "@/components/layout/PageBlocks";
import { toToolCardItems } from "@/components/layout/tool-card-items";
import { HUB_EXTRA_LINKS } from "@/data/related-clusters";
import { getToolById, isIndexableTool } from "@/lib/tools";

type HubTool = { id: string; name: string; route: string; description?: string };

export type HubToolGroup = {
	heading: string;
	blurb?: string;
	tools: HubTool[];
};

export type HubPageProps = {
	title: string;
	description: string;
	route: string;
	/** Flat tool list. Ignored for the grid when `groups` is given. */
	tools: HubTool[];
	/** Optional grouped listing, each group with its own <h2>. */
	groups?: HubToolGroup[];
	/** Heading above the flat grid. */
	toolsHeading?: string;
	guideTitle?: string;
	guidePoints?: string[];
	faqs?: { question: string; answer: string }[];
	badge?: string;
	/** Short processing / trust note under the description. */
	note?: React.ReactNode;
	/** Long-form copy rendered after the listing. */
	children?: React.ReactNode;
	/** Emit the shared StructuredData block (seo-hubs historically did). */
	includeSiteSchema?: boolean;
	/** Emit the ItemList JSON-LD for the first 20 tools offered to search engines. */
	includeItemList?: boolean;
	/** Number of tools to list in the flat grid (all by default). */
	limit?: number;
	/** Kept for compatibility; root layout owns the main landmark. */
	inLayoutMain?: boolean;
};

const DEFAULT_NOTE =
	"Most tools process files in your browser; tools that use an external service say so on their page. No sign-up required.";

const HUB_ROUTE = /^\/[a-z-]+-tools$/;

function isHubRoute(toolRoute: string, hubRoute: string): boolean {
	return toolRoute === hubRoute || HUB_ROUTE.test(toolRoute);
}

function itemListSchema(route: string, items: { route: string; name: string }[]) {
	return {
		"@context": "https://schema.org",
		"@type": "ItemList",
		itemListElement: items.map((item, index) => ({
			"@type": "ListItem",
			position: index + 1,
			name: item.name,
			url: buildCanonicalUrl(item.route),
		})),
		url: buildCanonicalUrl(route),
	};
}

function breadcrumbSchema(route: string, title: string) {
	return {
		"@context": "https://schema.org",
		"@type": "BreadcrumbList",
		itemListElement: [
			{ "@type": "ListItem", position: 1, name: "Home", item: buildCanonicalUrl("/") },
			{ "@type": "ListItem", position: 2, name: title, item: buildCanonicalUrl(route) },
		],
	};
}

function JsonLd({ data }: { data: unknown }) {
	return (
		<script
			type="application/ld+json"
			dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}
		/>
	);
}

/**
 * Shared layout for every category and topic hub: one <h1>, the tool listing
 * (flat or grouped), an optional checklist, FAQs and long-form copy. Server
 * component; tools arrive already resolved, so nothing is serialized for the
 * client beyond the Astryx elements themselves.
 */
export default function HubPage({
	title,
	description,
	route,
	tools,
	groups,
	toolsHeading,
	guideTitle = "How to get started",
	guidePoints = [],
	faqs = [],
	badge = "Free online tools",
	note = DEFAULT_NOTE,
	children,
	includeSiteSchema = true,
	includeItemList = true,
	limit,
	inLayoutMain = false,
}: HubPageProps) {
	// The registry files each hub page under its own category; never list a
	// hub (this one or another) as if it were a tool.
	const shortTitle = title.split(" — ")[0];
	const toolsOnly = tools.filter((tool) => !isHubRoute(tool.route, route));
	const listed = typeof limit === "number" ? toolsOnly.slice(0, limit) : toolsOnly;
	const total = groups ? groups.reduce((sum, g) => sum + g.tools.length, 0) : listed.length;
	const shown = new Set((groups ? groups.flatMap((group) => group.tools) : listed).map((tool) => tool.id));
	const extras = (HUB_EXTRA_LINKS[route] ?? []).flatMap((id) => (shown.has(id) ? [] : (getToolById(id) ?? [])));
	// A list for search engines must not name pages that ask not to be indexed.
	const indexable = toolsOnly.filter((tool) => {
		const entry = getToolById(tool.id);
		return entry ? isIndexableTool(entry) : false;
	});

	return (
		<>
			{includeSiteSchema ? <StructuredData /> : null}
			{includeItemList && indexable.length > 0 ? (
				<JsonLd data={itemListSchema(route, indexable.slice(0, 20).map((t) => ({ route: t.route, name: t.name })))} />
			) : null}
			<JsonLd data={breadcrumbSchema(route, shortTitle)} />

			<PageMain landmark={!inLayoutMain}>
				<PageIntro
					breadcrumbs={[{ name: shortTitle }]}
					eyebrow={badge}
					title={title}
					description={description}
					note={note}
					facts={[`${total} tools`, "Free", "No sign-up"]}
					actions={<SearchButton label="Search all tools" />}
				/>

				{groups ? (
					groups
						.filter((group) => group.tools.length > 0)
						.map((group) => (
							<PageSection key={group.heading} title={group.heading} description={group.blurb}>
								<ToolCardGrid tools={toToolCardItems(group.tools)} />
							</PageSection>
						))
				) : (
					<PageSection title={toolsHeading ?? `All ${shortTitle.toLowerCase()}`}>
						<ToolCardGrid tools={toToolCardItems(listed)} />
					</PageSection>
				)}

				{extras.length > 0 ? (
					<PageSection title="Also useful, from other categories">
						<ToolCardGrid tools={toToolCardItems(extras)} />
					</PageSection>
				) : null}

				{guidePoints.length > 0 ? (
					<PageSection title={guideTitle}>
						<Card padding={5}>
							<VStack as="ol" gap={3}>
								{guidePoints.map((point, index) => (
									<li key={point}>
										<Text color="secondary">
											<Text weight="semibold">{index + 1}. </Text>
											{point}
										</Text>
									</li>
								))}
							</VStack>
						</Card>
					</PageSection>
				) : null}

				{children}

				{faqs.length > 0 ? (
					<PageSection title="Common questions">
						<FaqList items={faqs} />
					</PageSection>
				) : null}
			</PageMain>
		</>
	);
}

/** Lightweight prose block for hub "about this category" copy. */
export function HubProse({ title, children }: { title: string; children: React.ReactNode }) {
	return (
		<section>
			<Card padding={6}>
				<VStack gap={3} maxWidth={820}>
					<Heading level={2}>{title}</Heading>
					{children}
				</VStack>
			</Card>
		</section>
	);
}

export function HubParagraph({ children }: { children: React.ReactNode }) {
	return (
		<Text as="p" color="secondary">
			{children}
		</Text>
	);
}

// Re-exported so hub pages can lay out extra grids without new primitives.
export { Grid };
