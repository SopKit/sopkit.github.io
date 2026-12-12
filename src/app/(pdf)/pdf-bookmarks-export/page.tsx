import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Export PDF Bookmarks",
	description: "Export nested bookmark titles and target pages as JSON. Free Export PDF Bookmarks on SopKit — Runs locally in your browser with most tools process on-device.",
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
