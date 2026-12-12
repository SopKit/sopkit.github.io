import { notFound } from "next/navigation";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { getToolByRoute } from "@/lib/tools";
import WordToPDF from "@/components/tools/pdf/WordToPDF";
import { generateToolMetadata } from "@/lib/seo";

export const metadata = generateToolMetadata({
	name: "Word to PDF",
	description: "Private Word to PDF: privately convert PDF documents entirely in your browser. Most SopKit tools process on-device in your browser; tools that use a network service disclose it on the page. Free, instant, and secure.",
	route: "/word-to-pdf",
	category: "pdf",
});

export default async function ToolPage() {
	const tool = getToolByRoute("/word-to-pdf");

	if (!tool) {
		return notFound();
	}

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<WordToPDF />
		</ToolLayout>
	);
}
