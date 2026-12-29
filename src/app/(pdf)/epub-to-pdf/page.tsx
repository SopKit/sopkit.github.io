import { notFound } from "next/navigation";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { getToolByRoute } from "@/lib/tools";
import { generateToolMetadata } from "@/lib/seo";
import EpubToPdf from "@/components/tools/pdf/EpubToPdf";

export const metadata = generateToolMetadata({
	name: "EPUB to PDF Converter",
	description: "Convert a DRM-free EPUB book to a PDF with real selectable text, chapter bookmarks and a page size and font size you choose.",
	route: "/epub-to-pdf",
	category: "pdf",
});

export default function ToolPage() {
	const tool = getToolByRoute("/epub-to-pdf");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<EpubToPdf />
		</ToolLayout>
	);
}
