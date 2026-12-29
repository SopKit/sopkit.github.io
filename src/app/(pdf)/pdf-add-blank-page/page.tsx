import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Add Blank Pages to PDF",
	description: "Insert blank pages into a PDF at the start, the end, around a given page or after every page. The new page matches the size of the one next to it.",
	route: "/pdf-add-blank-page",
	category: "pdf",
});

export default function ToolPage() {
	const tool = getToolByRoute("/pdf-add-blank-page");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="pdf-add-blank-page" />
		</ToolLayout>
	);
}
