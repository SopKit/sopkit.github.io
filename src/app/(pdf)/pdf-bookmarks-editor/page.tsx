import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "PDF Bookmark Editor",
	description: "Add, edit or delete PDF bookmarks as simple lines: title, then page. Paste a table of contents, shift all page numbers at once and check each target.",
	route: "/pdf-bookmarks-editor",
	category: "pdf",
});

export default function ToolPage() {
	const tool = getToolByRoute("/pdf-bookmarks-editor");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="pdf-bookmarks-editor" />
		</ToolLayout>
	);
}
