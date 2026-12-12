import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "PDF Form Creator",
	description: "Add editable text, checkbox, and selection fields to PDF pages. Free PDF Form Creator on SopKit — Runs locally in your browser with most tools process on-device.",
	route: "/pdf-form-creator",
	category: "pdf",
});

export default function ToolPage() {
	const tool = getToolByRoute("/pdf-form-creator");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="pdf-form-creator" />
		</ToolLayout>
	);
}
