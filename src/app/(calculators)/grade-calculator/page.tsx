import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Weighted Grade Calculator",
	description: "Calculate a grade from assignment scores and relative weights. Free Weighted Grade Calculator on SopKit — Runs locally in your browser with most tools process on-device.",
	route: "/grade-calculator",
	category: "calculators",
});

export default function ToolPage() {
	const tool = getToolByRoute("/grade-calculator");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="grade-calculator" />
		</ToolLayout>
	);
}
