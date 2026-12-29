import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Document Scanner",
	description: "Detect visible page edges in photos and export straightened PNG pages or one PDF. Free Document Scanner on SopKit. Runs locally in your browser, no signup.",
	route: "/document-scanner",
	category: "image",
});

export default function ToolPage() {
	const tool = getToolByRoute("/document-scanner");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="document-scanner" />
		</ToolLayout>
	);
}
