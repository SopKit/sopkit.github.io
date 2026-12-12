import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Burn Subtitles into Video",
	description: "Render captions from SRT or WebVTT directly into the video. Free Burn Subtitles into Video on SopKit — Runs locally in your browser with most tools process on-device.",
	route: "/video-burn-subtitles",
	category: "video",
});

export default function ToolPage() {
	const tool = getToolByRoute("/video-burn-subtitles");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="video-burn-subtitles" />
		</ToolLayout>
	);
}
