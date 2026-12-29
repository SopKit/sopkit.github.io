import { notFound } from "next/navigation";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { getToolByRoute } from "@/lib/tools";
import { generateToolMetadata } from "@/lib/seo";
import FinalGradeCalculator from "@/components/tools/calculators/FinalGradeCalculator";

export const metadata = generateToolMetadata({
	name: "Final Grade Calculator",
	description: "Find the score you need on the final exam to reach a target grade, from your current grade and how much the final counts.",
	route: "/final-grade-calculator",
	category: "calculators",
});

export default function ToolPage() {
	const tool = getToolByRoute("/final-grade-calculator");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<FinalGradeCalculator />
		</ToolLayout>
	);
}
