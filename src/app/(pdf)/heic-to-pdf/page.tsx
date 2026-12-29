import { notFound } from "next/navigation";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { getToolByRoute } from "@/lib/tools";
import { generateToolMetadata } from "@/lib/seo";
import HeicToPdf from "@/components/tools/pdf/HeicToPdf";

export const metadata = generateToolMetadata({
	name: "HEIC to PDF Converter",
	description: "Turn one or many iPhone HEIC photos into a single PDF, in the order you choose, with page size, orientation and margin options.",
	route: "/heic-to-pdf",
	category: "pdf",
});

export default function ToolPage() {
	const tool = getToolByRoute("/heic-to-pdf");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<HeicToPdf />
		</ToolLayout>
	);
}
