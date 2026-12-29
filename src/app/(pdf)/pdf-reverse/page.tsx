import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Reverse Pages",
	description: "Flip the page order. Free Reverse Pages on SopKit. Runs locally in your browser, with no signup and nothing to install.",
	route: "/pdf-reverse",
	category: "pdf",
});

export default function ToolPage() {
	const tool = getToolByRoute("/pdf-reverse");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="pdf-reverse" />
		</ToolLayout>
	);
}
