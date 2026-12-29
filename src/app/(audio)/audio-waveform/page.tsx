import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Waveform Viewer",
	description: "Render a waveform image for any audio file. Free Waveform Viewer on SopKit. Runs locally in your browser, with no signup and nothing to install.",
	route: "/audio-waveform",
	category: "audio",
});

export default function ToolPage() {
	const tool = getToolByRoute("/audio-waveform");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="audio-waveform" />
		</ToolLayout>
	);
}
