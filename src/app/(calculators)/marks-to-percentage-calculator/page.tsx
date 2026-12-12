import { notFound } from "next/navigation";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { getToolByRoute } from "@/lib/tools";
import { MarksPercentageCalculator } from "@/components/tools/calculators/NewHeroTools";
import { generateToolMetadata } from "@/lib/seo";

export const metadata = generateToolMetadata({
	name: "Marks to Percentage Calculator",
	description: "Convert subject-wise marks into total, percentage and division for board and semester results. Add any number of subjects free, no signup.",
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
