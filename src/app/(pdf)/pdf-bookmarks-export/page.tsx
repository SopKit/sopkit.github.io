import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Export PDF Bookmarks",
	description: "Export the bookmarks of a PDF as an indented outline, CSV or JSON with levels and page numbers. Page numbers count from the first page of the file.",
	route: "/pdf-bookmarks-export",
	category: "pdf",
});

export default function ToolPage() {
	const tool = getToolByRoute("/pdf-bookmarks-export");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="pdf-bookmarks-export" />
		</ToolLayout>
	);
}
