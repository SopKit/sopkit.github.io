import { notFound } from "next/navigation";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { getToolByRoute } from "@/lib/tools";
import { NoticePeriodCalculator } from "@/components/tools/calculators/NewHeroTools";
import { generateToolMetadata } from "@/lib/seo";

export const metadata = generateToolMetadata({
	name: "Notice Period Calculator",
	description: "Calculate your last working day from resignation date and notice period, and estimate the notice buyout amount for unserved days. Free, no signup.",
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
