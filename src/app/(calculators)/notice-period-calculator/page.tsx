import { notFound } from "next/navigation";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { getToolByRoute } from "@/lib/tools";
import NoticePeriodCalculator from "@/components/tools/calculators/NoticePeriodCalculator";
import { generateToolMetadata } from "@/lib/seo";

export const metadata = generateToolMetadata({
	name: "Notice Period Calculator",
	description: "Find the last day of a notice period in days or months, counted from the day you resign or the day after, and what the days you do not work would cost.",
	route: "/notice-period-calculator",
	category: "calculators",
});

export default async function ToolPage() {
	const tool = getToolByRoute("/notice-period-calculator");

	if (!tool) {
		return notFound();
	}

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<NoticePeriodCalculator />
		</ToolLayout>
	);
}
