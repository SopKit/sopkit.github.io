import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Remove Empty Lines",
	description: "Delete blank lines. Free Remove Empty Lines on SopKit. Runs locally in your browser, with no signup and nothing to install.",
	route: "/remove-empty-lines",
	category: "text",
});

export default function ToolPage() {
	const tool = getToolByRoute("/remove-empty-lines");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="remove-empty-lines" />
		</ToolLayout>
	);
}
