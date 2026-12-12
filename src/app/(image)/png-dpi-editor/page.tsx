import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "PNG DPI Editor",
	description: "Change PNG print resolution metadata without re-encoding pixels. Free PNG DPI Editor on SopKit — Runs locally in your browser with most tools process on-device.",
	route: "/png-dpi-editor",
	category: "image",
});

export default function ToolPage() {
	const tool = getToolByRoute("/png-dpi-editor");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="png-dpi-editor" />
		</ToolLayout>
	);
}
