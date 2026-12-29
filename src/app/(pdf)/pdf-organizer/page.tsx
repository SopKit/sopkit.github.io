import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Page Organizer",
	description: "Visual page grid for any document. Free Page Organizer on SopKit. Runs locally in your browser, with no signup and nothing to install.",
	route: "/pdf-organizer",
	category: "pdf",
});

export default function ToolPage() {
	const tool = getToolByRoute("/pdf-organizer");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="pdf-organizer" />
		</ToolLayout>
	);
}
