import { notFound } from "next/navigation";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { getToolByRoute } from "@/lib/tools";
import { NpsCalculator } from "@/components/tools/calculators/NewHeroTools";
import { generateToolMetadata } from "@/lib/seo";

export const metadata = generateToolMetadata({
	name: "NPS Calculator",
	description: "Estimate your NPS corpus and monthly pension under the exit rules of December 2025: 20% annuity for private accounts, 40% for government, and the tax on each.",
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
