import { notFound } from "next/navigation";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { getToolByRoute } from "@/lib/tools";
import PDFGrayscale from "@/components/tools/pdf/PDFGrayscale";
import { generateToolMetadata } from "@/lib/seo";

export const metadata = generateToolMetadata({
	name: "PDF Grayscale",
	description: "Private PDF Grayscale: privately convert PDF documents entirely in your browser. Most SopKit tools process on-device in your browser; tools that use a network service disclose it on the page. Free, instant, and secure.",
	route: "/pdf-grayscale",
	category: "pdf",
});

export default async function ToolPage() {
	const tool = getToolByRoute("/pdf-grayscale");

	if (!tool) {
		return notFound();
	}

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<PDFGrayscale />
		</ToolLayout>
	);
}
