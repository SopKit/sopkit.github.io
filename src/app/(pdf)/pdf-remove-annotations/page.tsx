import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Remove PDF Annotations",
	description: "Remove selected markup or links while retaining form fields. Free Remove PDF Annotations on SopKit — Runs locally in your browser with most tools process on-device.",
	route: "/pdf-remove-annotations",
	category: "pdf",
});

export default function ToolPage() {
	const tool = getToolByRoute("/pdf-remove-annotations");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="pdf-remove-annotations" />
		</ToolLayout>
	);
}
