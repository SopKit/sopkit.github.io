import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Replace PDF Bookmarks",
	description: "Create or replace PDF bookmarks from a JSON outline. Free Replace PDF Bookmarks on SopKit. Runs locally in your browser, with no signup and nothing to install.",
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
