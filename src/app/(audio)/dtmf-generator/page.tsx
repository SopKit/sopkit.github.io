import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "DTMF Tone Generator",
	description: "Telephone keypad tones for any number. Free DTMF Tone Generator on SopKit. Runs locally in your browser, with no signup and nothing to install.",
	route: "/dtmf-generator",
	category: "audio",
});

export default function ToolPage() {
	const tool = getToolByRoute("/dtmf-generator");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="dtmf-generator" />
		</ToolLayout>
	);
}
