import { notFound } from "next/navigation";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { getToolByRoute } from "@/lib/tools";
import PDFEditor from "@/components/tools/pdf/PDFEditor";
import { generateToolMetadata } from "@/lib/seo";

export const metadata = generateToolMetadata({
	name: "PDF Editor",
	description: "Type on a PDF, tick boxes, add a picture or cover a part, right where you click. Existing text cannot be retyped, and covered words stay in the file.",
	route: "/pdf-editor",
	category: "pdf",
});

export default async function ToolPage() {
	const tool = getToolByRoute("/pdf-editor");

	if (!tool) {
		return notFound();
	}

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<PDFEditor />
		</ToolLayout>
	);
}
