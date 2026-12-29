import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Remove Silence",
	description: "Cut long pauses and trim silent starts and ends. Free Remove Silence on SopKit. Runs locally in your browser, with no signup and nothing to install.",
	route: "/remove-silence",
	category: "audio",
});

export default function ToolPage() {
	const tool = getToolByRoute("/remove-silence");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="remove-silence" />
		</ToolLayout>
	);
}
