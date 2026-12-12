import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "PDF Structure Inspector",
	description: "Version, pages, fonts, attachments, color spaces and annotations. Free PDF Structure Inspector on SopKit — Runs locally in your browser with most tools process on-device.",
	route: "/pdf-structure",
	category: "pdf",
});

export default function ToolPage() {
	const tool = getToolByRoute("/pdf-structure");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="pdf-structure" />
		</ToolLayout>
	);
}
