import { getAllToolsByCategory, getToolById } from "@/lib/tools";
import HubPage, { HubParagraph, HubProse } from "@/components/seo/HubPage";
import { generateToolMetadata } from "@/lib/seo";
import CollectionPageJsonLd from "@/components/seo/CollectionPageJsonLd";
import { UTILITY_HUB_GROUPS } from "@/data/utility-hub-groups";

const DESCRIPTION =
	"Timers, device tests, unit converters, QR codes, random pickers, tax and percentage calculators, and link checks, sorted by the job they do.";

export const metadata = generateToolMetadata({
	name: "Utility Tools",
	description: DESCRIPTION,
	route: "/other-tools",
	category: "utilities",
});

// The registry files two hub pages in this category; they are not utilities.
const tools = getAllToolsByCategory("utilities").filter((tool) => !/^\/(other|text)-tools$/.test(tool.route));
const grouped = new Set(UTILITY_HUB_GROUPS.flatMap((group) => group.toolIds));
const groups = [
	...UTILITY_HUB_GROUPS.map(({ heading, blurb, toolIds }) => ({
		heading,
		blurb,
		tools: toolIds.flatMap((id) => getToolById(id) ?? []),
	})),
	{ heading: "More utilities", tools: tools.filter((tool) => !grouped.has(tool.id)) },
];

export default function UtilitiesHub() {
	return (
		<>
			<CollectionPageJsonLd groupKey="utilities" name="Utility Tools" description={DESCRIPTION} />
			<HubPage
				title="Utility Tools"
				description={DESCRIPTION}
				route="/other-tools"
				tools={tools}
				groups={groups}
				badge="Utility tools"
				includeSiteSchema={false}
				includeItemList={false}
				inLayoutMain
			>
				<HubProse title="Which of these contact a server">
					<HubParagraph>
						Converters, timers, generators and device tests work inside the page. Six tools cannot: the speed test
						exchanges data with Cloudflare, the two DNS lookups ask Google Public DNS, the two IP address pages ask a
						lookup service for your public address, and the currency converter downloads exchange rates.
					</HubParagraph>
				</HubProse>
			</HubPage>
		</>
	);
}
