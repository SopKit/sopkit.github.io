import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Binaural Beats",
	description: "Slightly different tones in each ear (headphones). Free Binaural Beats on SopKit. Runs locally in your browser, with no signup and nothing to install.",
	route: "/binaural-beats",
	category: "audio",
});

export default function ToolPage() {
	const tool = getToolByRoute("/binaural-beats");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="binaural-beats" />
		</ToolLayout>
	);
}
