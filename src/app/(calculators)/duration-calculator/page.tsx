import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Duration Calculator",
	description: "Add durations like 1h 30m + 2:20:00, convert to ISO 8601. Free Duration Calculator on SopKit — Runs locally in your browser with most tools process on-device.",
	route: "/duration-calculator",
	category: "calculators",
});

export default function ToolPage() {
	const tool = getToolByRoute("/duration-calculator");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="duration-calculator" />
		</ToolLayout>
	);
}
