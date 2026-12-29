import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Pitch Shifter",
	description: "Shift pitch up or down in semitones, keeping the length. Free Pitch Shifter on SopKit. Runs locally in your browser, with no signup and nothing to install.",
	route: "/audio-pitch",
	category: "audio",
});

export default function ToolPage() {
	const tool = getToolByRoute("/audio-pitch");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="audio-pitch" />
		</ToolLayout>
	);
}
