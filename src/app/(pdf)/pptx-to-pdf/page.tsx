import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "PowerPoint to PDF",
	description: "Convert PowerPoint slides (PPTX) to a PDF, one slide per page. Free PowerPoint to PDF on SopKit — Runs locally in your browser with most tools process on-device.",
	route: "/pptx-to-pdf",
	category: "pdf",
});

export default function ToolPage() {
	const tool = getToolByRoute("/pptx-to-pdf");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="pptx-to-pdf" />
		</ToolLayout>
	);
}
