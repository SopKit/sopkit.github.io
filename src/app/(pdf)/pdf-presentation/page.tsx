import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "PDF Presentation Mode",
	description: "Full-screen slides with keyboard navigation. Free PDF Presentation Mode on SopKit. Runs locally in your browser, with no signup and nothing to install.",
	route: "/pdf-presentation",
	category: "pdf",
});

export default function ToolPage() {
	const tool = getToolByRoute("/pdf-presentation");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="pdf-presentation" />
		</ToolLayout>
	);
}
