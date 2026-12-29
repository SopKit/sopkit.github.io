import { notFound } from "next/navigation";
import TimeCalculator from "@/components/tools/calculators/TimeCalculator";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Time Calculator",
	description: "Add and subtract hours, minutes and seconds. Free Time Calculator on SopKit. Runs locally in your browser, with no signup and nothing to install.",
	route: "/time-calculator",
	category: "calculators",
});

export default function ToolPage() {
	const tool = getToolByRoute("/time-calculator");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<TimeCalculator />
		</ToolLayout>
	);
}
