import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Subtitle Time Shifter",
	description: "Shift SRT or WebVTT subtitle cues forward or backward. Free Subtitle Time Shifter on SopKit — Runs locally in your browser with most tools process on-device.",
	route: "/subtitle-time-shifter",
	category: "text",
});

export default function ToolPage() {
	const tool = getToolByRoute("/subtitle-time-shifter");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="subtitle-time-shifter" />
		</ToolLayout>
	);
}
