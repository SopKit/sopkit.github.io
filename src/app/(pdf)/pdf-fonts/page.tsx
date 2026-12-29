import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "PDF Font Checker",
	description: "List the fonts in a PDF and see which are embedded, which are subsets and which will be replaced on other devices, with the pages that use them.",
	route: "/pdf-fonts",
	category: "pdf",
});

export default function ToolPage() {
	const tool = getToolByRoute("/pdf-fonts");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="pdf-fonts" />
		</ToolLayout>
	);
}
