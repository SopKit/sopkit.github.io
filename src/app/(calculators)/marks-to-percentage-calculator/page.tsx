import { notFound } from "next/navigation";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { getToolByRoute } from "@/lib/tools";
import { MarksPercentageCalculator } from "@/components/tools/calculators/NewHeroTools";
import { generateToolMetadata } from "@/lib/seo";

export const metadata = generateToolMetadata({
	name: "Marks to Percentage Calculator",
	description: "Add your subject marks to get the total and percentage. Mix papers out of 100, 80 or 50, and count all subjects or only your best four or five.",
	route: "/marks-to-percentage-calculator",
	category: "calculators",
});

export default async function ToolPage() {
	const tool = getToolByRoute("/marks-to-percentage-calculator");

	if (!tool) {
		return notFound();
	}

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<MarksPercentageCalculator />
		</ToolLayout>
	);
}
