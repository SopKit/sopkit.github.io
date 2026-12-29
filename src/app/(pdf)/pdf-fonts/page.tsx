import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "PDF Font Inspector",
	description: "Which fonts are used, embedded or substituted. Free PDF Font Inspector on SopKit. Runs locally in your browser, with no signup and nothing to install.",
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
