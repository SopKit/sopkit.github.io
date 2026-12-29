import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Crop PDF",
	description: "Trim page margins, with automatic white-space detection. Free Crop PDF on SopKit. Runs locally in your browser, with no signup and nothing to install.",
	route: "/pdf-crop",
	category: "pdf",
});

export default function ToolPage() {
	const tool = getToolByRoute("/pdf-crop");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="pdf-crop" />
		</ToolLayout>
	);
}
