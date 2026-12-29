import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "CBZ to PDF",
	description: "Convert CBZ comics to PDF with pages in the right order. JPEG pages keep their quality, double pages stay whole, and you can fit pages to A4 for printing.",
	route: "/cbz-to-pdf",
	category: "pdf",
});

export default function ToolPage() {
	const tool = getToolByRoute("/cbz-to-pdf");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="cbz-to-pdf" />
		</ToolLayout>
	);
}
