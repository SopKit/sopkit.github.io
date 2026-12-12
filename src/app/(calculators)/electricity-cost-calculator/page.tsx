import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Electricity Cost Calculator",
	description: "Running cost of a device per day, month and year. Free Electricity Cost Calculator on SopKit — Runs locally in your browser with most tools process on-device.",
	route: "/electricity-cost-calculator",
	category: "calculators",
});

export default function ToolPage() {
	const tool = getToolByRoute("/electricity-cost-calculator");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="electricity-cost-calculator" />
		</ToolLayout>
	);
}
