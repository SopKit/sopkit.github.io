import { notFound } from "next/navigation";
import SpeechToTextTool from "@/components/tools/audio/SpeechToTextTool";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Speech to Text",
	description: "Record or upload audio to transcribe with a browser-based Whisper model. Choose English or multilingual models, edit the transcript, and save it as a text file.",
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
