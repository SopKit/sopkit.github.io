import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Subtitle Frame Rate Retime",
	description: "Scale subtitle timestamps from one frame rate to another. Free Subtitle Frame Rate Retime on SopKit — Runs locally in your browser with most tools process on-device.",
	route: "/subtitle-fps-retime",
	category: "text",
});

export default function ToolPage() {
	const tool = getToolByRoute("/subtitle-fps-retime");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="subtitle-fps-retime" />
		</ToolLayout>
	);
}
