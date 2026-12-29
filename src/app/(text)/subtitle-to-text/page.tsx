import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Subtitles to Text",
	description: "Extract plain captions from SRT or WebVTT files. Free Subtitles to Text on SopKit. Runs locally in your browser, with no signup and nothing to install.",
	route: "/subtitle-to-text",
	category: "text",
});

export default function ToolPage() {
	const tool = getToolByRoute("/subtitle-to-text");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="subtitle-to-text" />
		</ToolLayout>
	);
}
