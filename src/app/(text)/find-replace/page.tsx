import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Find & Replace",
	description: "Replace text with plain or regex search. Free Find & Replace on SopKit. Runs locally in your browser, with no signup and nothing to install.",
	route: "/find-replace",
	category: "text",
});

export default function ToolPage() {
	const tool = getToolByRoute("/find-replace");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="find-replace" />
		</ToolLayout>
	);
}
