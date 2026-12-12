import { getAllToolsByCategory } from "@/lib/tools";
import HubPage, { HubParagraph, HubProse } from "@/components/seo/HubPage";
import { generateToolMetadata } from "@/lib/seo";
import CollectionPageJsonLd from "@/components/seo/CollectionPageJsonLd";

export const metadata = generateToolMetadata({
	name: "Calculators",
	description: "Privacy-friendly, browser-based calculators. Run secure local processing in your browser with local-first processing for most tools. Fast, safe, and free forever.",
	route: "/calculators",
	category: "calculators",
});

export default function CalculatorsHub() {
	const tools = getAllToolsByCategory("calculators");

	return (
		<>
			<CollectionPageJsonLd groupKey="calculators" name="Free Online Calculators Collection" description="A comprehensive collection of free online calculators for finance, health, math, and everyday needs." />
			<HubPage
				title="Calculators — Finance, Study, Health and Home"
				description="EMI, SIP, FD, tax and salary calculators, CGPA and attendance calculators, and estimates for bricks, paint, tiles and everyday budgets."
				route="/calculators"
				tools={tools}
				badge="Calculators"
				includeSiteSchema={false}
				includeItemList={false}
				inLayoutMain
			>
				<HubProse title="How to use these calculators">
					<HubParagraph>
						Finance calculators cover loans, EMIs, SIPs, fixed and recurring deposits, compound interest, income tax and take-home salary. Study calculators convert SGPA and CGPA, and work out attendance and required marks.
					</HubParagraph>
					<HubParagraph>
						Home calculators estimate bricks, paint and tiles, and everyday ones handle tips, fuel cost, inflation and savings goals.
					</HubParagraph>
					<HubParagraph>
						Results are estimates based on the formula shown on each page. For loans, tax or health decisions, confirm the numbers with your bank, a tax professional or a doctor. Calculations run in your browser and inputs are not stored.
					</HubParagraph>
				</HubProse>
			</HubPage>
		</>
	);
}
