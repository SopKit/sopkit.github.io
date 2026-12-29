import { getAllToolsByCategory } from "@/lib/tools";
import HubPage, { HubParagraph, HubProse } from "@/components/seo/HubPage";
import { constructPageMetadata } from "@/seo/metadata";
import CollectionPageJsonLd from "@/components/seo/CollectionPageJsonLd";

export const metadata = constructPageMetadata({
	title: "Calculators: Loans, Tax, Grades, Health and Home",
	description: "EMI, SIP, income tax and salary calculators for India, CGPA and attendance, BMI, percentages, and estimates for bricks, paint and tiles.",
	pathname: "/calculators",
});

export default function CalculatorsHub() {
	const tools = getAllToolsByCategory("calculators");

	return (
		<>
			<CollectionPageJsonLd groupKey="calculators" name="Free Online Calculators Collection" description="Calculators for loans, savings, tax, grades, health, percentages and building materials." />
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
