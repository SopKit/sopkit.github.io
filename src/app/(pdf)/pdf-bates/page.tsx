import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Bates Numbering",
	description: "Sequential legal numbering like ACME-000001. Free Bates Numbering on SopKit. Runs locally in your browser, with no signup and nothing to install.",
	route: "/pdf-bates",
	category: "pdf",
});

export default function ToolPage() {
	const tool = getToolByRoute("/pdf-bates");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="pdf-bates" />
		</ToolLayout>
	);
}
