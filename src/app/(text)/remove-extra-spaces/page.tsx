import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Remove Extra Spaces",
	description: "Collapse runs of spaces into one. Free Remove Extra Spaces on SopKit. Runs locally in your browser, with no signup and nothing to install.",
	route: "/remove-extra-spaces",
	category: "text",
});

export default function ToolPage() {
	const tool = getToolByRoute("/remove-extra-spaces");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="remove-extra-spaces" />
		</ToolLayout>
	);
}
