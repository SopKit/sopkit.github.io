import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Attach Files to PDF",
	description: "Embed files in a PDF as attachments. Free Attach Files to PDF on SopKit. Runs locally in your browser, with no signup and nothing to install.",
	route: "/pdf-attach-files",
	category: "pdf",
});

export default function ToolPage() {
	const tool = getToolByRoute("/pdf-attach-files");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="pdf-attach-files" />
		</ToolLayout>
	);
}
