import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Extract Audio from Video",
	description: "Save a video’s soundtrack as WAV (trim and fade optional). Free Extract Audio from Video on SopKit — Runs locally in your browser with most tools process on-device.",
	route: "/extract-audio",
	category: "audio",
});

export default function ToolPage() {
	const tool = getToolByRoute("/extract-audio");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="extract-audio" />
		</ToolLayout>
	);
}
