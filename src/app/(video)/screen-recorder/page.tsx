import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Screen Recorder",
	description: "Record your screen, a window or a tab, with mic and system audio. Free Screen Recorder on SopKit — Runs locally in your browser with most tools process on-device.",
	route: "/screen-recorder",
	category: "video",
});

export default function ToolPage() {
	const tool = getToolByRoute("/screen-recorder");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="screen-recorder" />
		</ToolLayout>
	);
}
