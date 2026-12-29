import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Export PDF Comments and Highlights",
	description: "Export PDF comments and highlights with the marked text, page, author and date as TXT, CSV or JSON. Flattened marks and scans cannot be read.",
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
