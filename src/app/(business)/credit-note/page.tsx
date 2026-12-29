import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Credit Note",
	description: "Credit notes for refunds and invoice corrections. Free Credit Note on SopKit. Runs locally in your browser, with no signup and nothing to install.",
	route: "/credit-note",
	category: "business",
});

export default function ToolPage() {
	const tool = getToolByRoute("/credit-note");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="credit-note" />
		</ToolLayout>
	);
}
