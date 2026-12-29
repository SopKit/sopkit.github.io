import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Extract Mentions",
	description: "Collect @mentions from posts. Free Extract Mentions on SopKit. Runs locally in your browser, with no signup and nothing to install.",
	route: "/extract-mentions",
	category: "text",
});

export default function ToolPage() {
	const tool = getToolByRoute("/extract-mentions");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="extract-mentions" />
		</ToolLayout>
	);
}
