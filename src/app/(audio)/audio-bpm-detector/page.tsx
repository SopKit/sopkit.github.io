import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Audio BPM Detector",
	description: "Estimate tempo and the first beat from an audio recording. Free Audio BPM Detector on SopKit — Runs locally in your browser with most tools process on-device.",
	route: "/audio-bpm-detector",
	category: "audio",
});

export default function ToolPage() {
	const tool = getToolByRoute("/audio-bpm-detector");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="audio-bpm-detector" />
		</ToolLayout>
	);
}
