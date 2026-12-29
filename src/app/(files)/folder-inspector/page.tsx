import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Folder Overview",
	description: "Count files by type across a dropped folder. Free Folder Overview on SopKit. Runs locally in your browser, with no signup and nothing to install.",
	route: "/folder-inspector",
	category: "files",
});

export default function ToolPage() {
	const tool = getToolByRoute("/folder-inspector");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="folder-inspector" />
		</ToolLayout>
	);
}
