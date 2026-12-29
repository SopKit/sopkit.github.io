import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "TIFF to PDF",
	description: "Convert ordered pages from a TIFF scan into one PDF. Free TIFF to PDF on SopKit. Runs locally in your browser, with no signup and nothing to install.",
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
