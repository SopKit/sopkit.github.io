import { notFound } from "next/navigation";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { getToolByRoute } from "@/lib/tools";
import PDFToImage from "@/components/tools/pdf/PDFToImage";
import { generateToolMetadata } from "@/lib/seo";


export const metadata = generateToolMetadata({
	name: "PDF to JPG Converter",
	description: "Private PDF to JPG Converter: privately convert PDF documents entirely in your browser. Most SopKit tools process on-device in your browser; tools that use a network service disclose it on the page. Free, instant, and secure.",
	route: "/pdf-to-jpg-converter",
	category: "pdf",
});

export default function ToolPage() {
	const tool = getToolByRoute("/pdf-to-jpg-converter");

	if (!tool) {
		return notFound();
	}

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<PDFToImage />
		</ToolLayout>
	);
}
