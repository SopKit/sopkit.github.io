import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "PDF to HTML",
	description: "Convert a PDF to a clean HTML page with real headings, lists, tables and links. One self-contained file with preview. Shows what is kept and what is not.",
	route: "/pdf-to-html",
	category: "pdf",
});

export default function ToolPage() {
	const tool = getToolByRoute("/pdf-to-html");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="pdf-to-html" />
		</ToolLayout>
	);
}
