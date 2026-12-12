import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "PDF Layers",
	description: "Inspect optional-content groups and save new default layer visibility. Free PDF Layers on SopKit — Runs locally in your browser with most tools process on-device.",
	route: "/pdf-layers",
	category: "pdf",
});

export default function ToolPage() {
	const tool = getToolByRoute("/pdf-layers");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="pdf-layers" />
		</ToolLayout>
	);
}
