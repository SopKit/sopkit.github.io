import { notFound } from "next/navigation";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";
import WeekNumberCalculator from "@/components/tools/calculators/WeekNumberCalculator";

export const metadata = generateToolMetadata({
	name: "Week Number Calculator",
	description: "Find the ISO week number of today or any date, the US number next to it, and the first and last day of any week. Shows which years have 53 weeks.",
	route: "/week-number",
	category: "calculators",
});

export default function ToolPage() {
	const tool = getToolByRoute("/week-number");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<WeekNumberCalculator />
		</ToolLayout>
	);
}
