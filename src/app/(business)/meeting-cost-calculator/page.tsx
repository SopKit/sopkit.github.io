import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Meeting Cost Calculator",
	description: "Estimate meeting cost from duration, rate and number of participants. Free Meeting Cost Calculator on SopKit. Runs locally in your browser, no signup.",
	route: "/meeting-cost-calculator",
	category: "business",
});

export default function ToolPage() {
	const tool = getToolByRoute("/meeting-cost-calculator");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="meeting-cost-calculator" />
		</ToolLayout>
	);
}
