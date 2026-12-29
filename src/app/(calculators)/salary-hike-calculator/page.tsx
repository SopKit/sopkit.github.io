import { notFound } from "next/navigation";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { getToolByRoute } from "@/lib/tools";
import { SalaryHikeCalculator } from "@/components/tools/calculators/NewHeroTools";
import { generateToolMetadata } from "@/lib/seo";

export const metadata = generateToolMetadata({
	name: "Salary Hike Calculator",
	description: "Find your new salary after a hike, or the hike percentage between two salaries. Shows the monthly gain before and after 2026-27 tax, and five years ahead.",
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
