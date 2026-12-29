import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Audio and Video to MP3",
	description: "Encode audio or a supported video soundtrack as MP3. Free Audio and Video to MP3 on SopKit. Runs locally in your browser, with no signup and nothing to install.",
	route: "/audio-to-mp3",
	category: "audio",
});

export default function ToolPage() {
	const tool = getToolByRoute("/audio-to-mp3");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="audio-to-mp3" />
		</ToolLayout>
	);
}
