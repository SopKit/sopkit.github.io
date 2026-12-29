import { notFound } from "next/navigation";
import SpeechToTextTool from "@/components/tools/audio/SpeechToTextTool";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Speech to Text",
	description: "Turn a recording into text on your own device with Whisper. Up to 60 minutes per file, 99 languages, microphone or MP3, WAV, M4A and MP4. No upload.",
	route: "/speech-to-text",
	category: "audio",
});

export default async function ToolPage() {
	const tool = getToolByRoute("/speech-to-text");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<SpeechToTextTool />
		</ToolLayout>
	);
}
