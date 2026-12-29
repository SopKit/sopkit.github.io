import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "PDF to Text",
	description: "Extract the text layer from every page. Free PDF to Text on SopKit. Runs locally in your browser, with no signup and nothing to install.",
	route: "/pdf-to-text",
	category: "pdf",
});

export default function ToolPage() {
	const tool = getToolByRoute("/pdf-to-text");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="pdf-to-text" />
		</ToolLayout>
	);
}
