import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "PDF Fast Web View",
	description: "Linearize a PDF for progressive loading on the web. Free PDF Fast Web View on SopKit. Runs locally in your browser, with no signup and nothing to install.",
	route: "/pdf-linearize",
	category: "pdf",
});

export default function ToolPage() {
	const tool = getToolByRoute("/pdf-linearize");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="pdf-linearize" />
		</ToolLayout>
	);
}
