import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Running Pace Calculator",
	description: "Pace, speed and race-time predictions. Free Running Pace Calculator on SopKit. Runs locally in your browser, with no signup and nothing to install.",
	route: "/pace-calculator",
	category: "calculators",
});

export default function ToolPage() {
	const tool = getToolByRoute("/pace-calculator");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="pace-calculator" />
		</ToolLayout>
	);
}
