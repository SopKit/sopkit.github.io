import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "PDF Header & Footer",
	description: "Add file name, dates and page numbers to the top and bottom. Free PDF Header & Footer on SopKit — Runs locally in your browser with most tools process on-device.",
	route: "/pdf-header-footer",
	category: "pdf",
});

export default function ToolPage() {
	const tool = getToolByRoute("/pdf-header-footer");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="pdf-header-footer" />
		</ToolLayout>
	);
}
