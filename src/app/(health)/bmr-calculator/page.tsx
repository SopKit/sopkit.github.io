import { notFound } from "next/navigation";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { getToolByRoute } from "@/lib/tools";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import { generateToolMetadata } from "@/lib/seo";


export const metadata = generateToolMetadata({
	name: "BMR Calculator (Basal Metabolic Rate)",
	description: "Privacy-friendly, browser-based bmr calculator (basal metabolic rate). Runs in your browser with no signup and no data selling. No AI training on your data. Free to use.",
	route: "/bmr-calculator",
	category: "health",
});

export default function ToolPage() {
	const tool = getToolByRoute("/bmr-calculator");

	if (!tool) {
		return notFound();
	}

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId={tool.id} />
		</ToolLayout>
	);
}
