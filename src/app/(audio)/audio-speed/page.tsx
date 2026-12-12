import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Change Audio Speed",
	description: "Speed up or slow down audio (pitch follows, like a tape). Free Change Audio Speed on SopKit — Runs locally in your browser with most tools process on-device.",
	route: "/audio-speed",
	category: "audio",
});

export default function ToolPage() {
	const tool = getToolByRoute("/audio-speed");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="audio-speed" />
		</ToolLayout>
	);
}
