import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Audio Spectrogram",
	description: "See frequencies over time; find the dominant pitch. Free Audio Spectrogram on SopKit. Runs locally in your browser, with no signup and nothing to install.",
	route: "/audio-spectrogram",
	category: "audio",
});

export default function ToolPage() {
	const tool = getToolByRoute("/audio-spectrogram");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="audio-spectrogram" />
		</ToolLayout>
	);
}
