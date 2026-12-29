import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Whitespace Visualizer",
	description: "Reveal tabs, NBSPs and invisible characters. Free Whitespace Visualizer on SopKit. Runs locally in your browser, with no signup and nothing to install.",
	route: "/whitespace-visualizer",
	category: "text",
});

export default function ToolPage() {
	const tool = getToolByRoute("/whitespace-visualizer");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="whitespace-visualizer" />
		</ToolLayout>
	);
}
