import { notFound } from "next/navigation";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { getToolByRoute } from "@/lib/tools";
import { NpsCalculator } from "@/components/tools/calculators/NewHeroTools";
import { generateToolMetadata } from "@/lib/seo";

export const metadata = generateToolMetadata({
	name: "NPS Calculator",
	description: "Estimate your NPS retirement corpus, tax-free lump sum and monthly annuity pension from monthly contributions, age and expected returns. Free, no signup.",
	route: "/nps-calculator",
	category: "calculators",
});

export default async function ToolPage() {
	const tool = getToolByRoute("/nps-calculator");

	if (!tool) {
		return notFound();
	}

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<NpsCalculator />
		</ToolLayout>
	);
}
