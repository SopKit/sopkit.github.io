import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Meeting Cost Calculator",
	description: "Estimate meeting cost from duration, rate and number of participants. Runs locally in your browser with most tools process on-device.",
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
