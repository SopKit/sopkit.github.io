import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "PDF to TIFF",
	description: "Convert a PDF to one multipage TIFF or to one file per page. Color, gray or black and white CCITT Group 4 for fax and archives, with the DPI you need.",
	route: "/pdf-to-tiff",
	category: "pdf",
});

export default function ToolPage() {
	const tool = getToolByRoute("/pdf-to-tiff");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="pdf-to-tiff" />
		</ToolLayout>
	);
}
