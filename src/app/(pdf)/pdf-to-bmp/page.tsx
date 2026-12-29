import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "PDF to BMP",
	description: "Convert PDF pages to uncompressed 24-bit BMP files for old software, machines and small displays. Set the DPI and work out the exact file size beforehand.",
	route: "/pdf-to-bmp",
	category: "pdf",
});

export default function ToolPage() {
	const tool = getToolByRoute("/pdf-to-bmp");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="pdf-to-bmp" />
		</ToolLayout>
	);
}
