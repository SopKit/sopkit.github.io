import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Change Tempo (Keep Pitch)",
	description: "Faster or slower audio without the chipmunk effect. Free Change Tempo (Keep Pitch) on SopKit — Runs locally in your browser with most tools process on-device.",
	route: "/audio-tempo",
	category: "audio",
});

export default function ToolPage() {
	const tool = getToolByRoute("/audio-tempo");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="audio-tempo" />
		</ToolLayout>
	);
}
