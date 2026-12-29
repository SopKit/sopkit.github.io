import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Sign PDF",
	description: "Draw or type a signature and place it. Free Sign PDF on SopKit. Runs locally in your browser, with no signup and nothing to install.",
	route: "/pdf-sign",
	category: "pdf",
});

export default function ToolPage() {
	const tool = getToolByRoute("/pdf-sign");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="pdf-sign" />
		</ToolLayout>
	);
}
