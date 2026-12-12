import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Smart Quotes to Straight",
	description: "Replace curly quotes and apostrophes with straight ones. Free Smart Quotes to Straight on SopKit — Runs locally in your browser with most tools process on-device.",
	route: "/smart-quotes",
	category: "text",
});

export default function ToolPage() {
	const tool = getToolByRoute("/smart-quotes");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="smart-quotes" />
		</ToolLayout>
	);
}
