import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Voice Recorder",
	description: "Record audio from your microphone, save as WebM/M4A or WAV. Free Voice Recorder on SopKit. Runs locally in your browser, with no signup and nothing to install.",
	route: "/voice-recorder",
	category: "audio",
});

export default function ToolPage() {
	const tool = getToolByRoute("/voice-recorder");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="voice-recorder" />
		</ToolLayout>
	);
}
