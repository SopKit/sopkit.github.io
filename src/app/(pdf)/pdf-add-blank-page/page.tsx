import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Add Blank PDF Pages",
	description: "Insert or append blank pages in a PDF. Free Add Blank PDF Pages on SopKit. Runs locally in your browser, with no signup and nothing to install.",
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
