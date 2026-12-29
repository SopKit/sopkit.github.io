import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Extract Pages",
	description: "Pick pages and save them as a new PDF. Free Extract Pages on SopKit. Runs locally in your browser, with no signup and nothing to install.",
	route: "/pdf-extract",
	category: "pdf",
});

export default function ToolPage() {
	const tool = getToolByRoute("/pdf-extract");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="pdf-extract" />
		</ToolLayout>
	);
}
