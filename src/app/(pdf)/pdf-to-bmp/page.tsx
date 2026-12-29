import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "PDF to BMP",
	description: "Render selected PDF pages as individual bitmap images. Free PDF to BMP on SopKit. Runs locally in your browser, with no signup and nothing to install.",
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
