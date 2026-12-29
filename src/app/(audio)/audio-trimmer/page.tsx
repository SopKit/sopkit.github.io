import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Audio Trimmer",
	description: "Cut a section of audio and save it as WAV. Free Audio Trimmer on SopKit. Runs locally in your browser, with no signup and nothing to install.",
	route: "/audio-trimmer",
	category: "audio",
});

export default function ToolPage() {
	const tool = getToolByRoute("/audio-trimmer");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="audio-trimmer" />
		</ToolLayout>
	);
}
