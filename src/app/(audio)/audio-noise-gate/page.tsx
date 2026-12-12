import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Audio Noise Gate",
	description: "Reduce audio below a threshold while preserving its length. Free Audio Noise Gate on SopKit — Runs locally in your browser with most tools process on-device.",
	route: "/audio-noise-gate",
	category: "audio",
});

export default function ToolPage() {
	const tool = getToolByRoute("/audio-noise-gate");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="audio-noise-gate" />
		</ToolLayout>
	);
}
