import { notFound } from "next/navigation";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { getToolByRoute } from "@/lib/tools";
import AudioEqualizerTool from "@/components/tools/audio/AudioEqualizerTool";
import { generateToolMetadata } from "@/lib/seo";

export const metadata = generateToolMetadata({
	name: "Audio Equalizer",
	description: "Private Audio Equalizer: privately adjust audio frequencies entirely in your browser. Most SopKit tools process on-device in your browser; tools that use a network service disclose it on the page. Free, instant, and secure.",
	route: "/audio-equalizer",
	category: "audio",
});

export default function ToolPage() {
	const tool = getToolByRoute("/audio-equalizer");

	if (!tool) {
		return notFound();
	}

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<AudioEqualizerTool />
		</ToolLayout>
	);
}
