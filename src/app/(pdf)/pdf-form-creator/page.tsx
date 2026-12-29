import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Fillable PDF Form Creator",
	description: "Draw text boxes, checkboxes and dropdowns on any PDF to make it fillable. Fields can be required. No signature fields, calculations or send button.",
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
