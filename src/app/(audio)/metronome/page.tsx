import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Metronome",
	description: "Accurate clicks with accents, 30–260 BPM. Free Metronome on SopKit. Runs locally in your browser, with no signup and nothing to install.",
	route: "/metronome",
	category: "audio",
});

export default function ToolPage() {
	const tool = getToolByRoute("/metronome");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="metronome" />
		</ToolLayout>
	);
}
