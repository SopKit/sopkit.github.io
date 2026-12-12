import { notFound } from "next/navigation";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { getToolByRoute } from "@/lib/tools";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import { generateToolMetadata } from "@/lib/seo";


export const metadata = generateToolMetadata({
	name: "Text Reverser",
	description: "Private Text Reverser: privately process text content entirely in your browser. Most SopKit tools process on-device in your browser; tools that use a network service disclose it on the page. Free, instant, and secure.",
	route: "/text-reverser",
	category: "text",
});

export default function ToolPage() {
	const tool = getToolByRoute("/text-reverser");

	if (!tool) {
		return notFound();
	}

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId={tool.id} />
		</ToolLayout>
	);
}
