import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "PDF Page Size & Orientation",
	description: "Exact size, paper name, rotation and boxes for every page. Free PDF Page Size & Orientation on SopKit — Runs locally in your browser with most tools process on-device.",
	route: "/pdf-page-dimensions",
	category: "pdf",
});

export default function ToolPage() {
	const tool = getToolByRoute("/pdf-page-dimensions");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="pdf-page-dimensions" />
		</ToolLayout>
	);
}
