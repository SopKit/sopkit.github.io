import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "TIFF to PDF",
	description: "Convert TIFF scans and faxes to PDF at their true paper size. Joins several files, keeps all pages of a multipage TIFF and corrects uneven fax resolution.",
	route: "/tiff-to-pdf",
	category: "pdf",
});

export default function ToolPage() {
	const tool = getToolByRoute("/tiff-to-pdf");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="tiff-to-pdf" />
		</ToolLayout>
	);
}
