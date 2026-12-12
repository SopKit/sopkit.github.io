import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Audio to WAV Converter",
	description: "Convert MP3, M4A, Ogg, FLAC or video audio to WAV (16/24/32-bit, any sample rate). Runs locally in your browser with most tools process on-device.",
	route: "/audio-converter",
	category: "audio",
});

export default function ToolPage() {
	const tool = getToolByRoute("/audio-converter");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="audio-converter" />
		</ToolLayout>
	);
}
