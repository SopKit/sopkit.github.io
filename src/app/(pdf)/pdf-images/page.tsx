import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Extract PDF Images",
	description: "Save the images embedded inside a PDF. Free Extract PDF Images on SopKit. Runs locally in your browser, with no signup and nothing to install.",
	route: "/pdf-images",
	category: "pdf",
});

export default function ToolPage() {
	const tool = getToolByRoute("/pdf-images");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="pdf-images" />
		</ToolLayout>
	);
}
