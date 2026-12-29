import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Merge Front & Back Scans",
	description: "Interleave two PDFs: front 1, back 1, front 2…. Free Merge Front & Back Scans on SopKit. Runs locally in your browser, with no signup and nothing to install.",
	route: "/pdf-interleave",
	category: "pdf",
});

export default function ToolPage() {
	const tool = getToolByRoute("/pdf-interleave");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="pdf-interleave" />
		</ToolLayout>
	);
}
