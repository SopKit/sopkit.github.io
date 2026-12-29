import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Add Margins to PDF",
	description: "Add white space to PDF pages in mm, inches or points for binding or notes. Text keeps its size, and margins can be mirrored for double-sided printing.",
	route: "/pdf-margins",
	category: "pdf",
});

export default function ToolPage() {
	const tool = getToolByRoute("/pdf-margins");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="pdf-margins" />
		</ToolLayout>
	);
}
