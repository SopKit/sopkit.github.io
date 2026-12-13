import { notFound } from "next/navigation";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { getToolByRoute } from "@/lib/tools";
import TextToSpeechTool from "@/components/tools/audio/TextToSpeechTool";
import { generateToolMetadata } from "@/lib/seo";

export const metadata = generateToolMetadata({
	name: "Text to Speech",
	description: "Write a script, choose a Kokoro or OpenAI voice, adjust the pace, then generate and download WAV or MP3 audio. Local generation runs privately in your browser.",
	route: "/text-to-speech",
	category: "audio",
});

export default async function ToolPage() {
	const tool = getToolByRoute("/text-to-speech");

	if (!tool) {
		return notFound();
	}

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<TextToSpeechTool />
		</ToolLayout>
	);
}
