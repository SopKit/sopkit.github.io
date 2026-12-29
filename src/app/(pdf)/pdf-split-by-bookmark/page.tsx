import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Split PDF by Bookmark",
	description: "Create one PDF per top-level bookmark page range. Free Split PDF by Bookmark on SopKit. Runs locally in your browser, with no signup and nothing to install.",
	route: "/pdf-split-by-bookmark",
	category: "pdf",
});

export default function ToolPage() {
	const tool = getToolByRoute("/pdf-split-by-bookmark");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="pdf-split-by-bookmark" />
		</ToolLayout>
	);
}
