import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Tone Generator",
	description: "Sine, square, saw and triangle tones at any frequency. Free Tone Generator on SopKit. Runs locally in your browser, with no signup and nothing to install.",
	route: "/tone-generator",
	category: "audio",
});

export default function ToolPage() {
	const tool = getToolByRoute("/tone-generator");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="tone-generator" />
		</ToolLayout>
	);
}
