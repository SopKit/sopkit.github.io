import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Compare PDFs",
	description: "Side-by-side, overlay, blink and difference views with per-page change scores. Free Compare PDFs on SopKit — Runs locally in your browser with most tools process on-device.",
	route: "/pdf-compare",
	category: "pdf",
});

export default function ToolPage() {
	const tool = getToolByRoute("/pdf-compare");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="pdf-compare" />
		</ToolLayout>
	);
}
