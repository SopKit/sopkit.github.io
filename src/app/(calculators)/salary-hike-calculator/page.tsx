import { notFound } from "next/navigation";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { getToolByRoute } from "@/lib/tools";
import { SalaryHikeCalculator } from "@/components/tools/calculators/NewHeroTools";
import { generateToolMetadata } from "@/lib/seo";

export const metadata = generateToolMetadata({
	name: "Salary Hike Calculator",
	description: "Calculate new CTC after a salary hike percentage, extra monthly pay, and multi-year compounding at the same increment rate. Free, no signup.",
	route: "/salary-hike-calculator",
	category: "calculators",
});

export default async function ToolPage() {
	const tool = getToolByRoute("/salary-hike-calculator");

	if (!tool) {
		return notFound();
	}

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<SalaryHikeCalculator />
		</ToolLayout>
	);
}
