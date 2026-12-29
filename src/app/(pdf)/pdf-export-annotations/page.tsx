import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Export PDF Annotations",
	description: "Export PDF comments and link annotations as JSON. Free Export PDF Annotations on SopKit. Runs locally in your browser, with no signup and nothing to install.",
	route: "/pdf-export-annotations",
	category: "pdf",
});

export default function ToolPage() {
	const tool = getToolByRoute("/pdf-export-annotations");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="pdf-export-annotations" />
		</ToolLayout>
	);
}
