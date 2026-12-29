import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Extract Hashtags",
	description: "Collect #hashtags from posts. Free Extract Hashtags on SopKit. Runs locally in your browser, with no signup and nothing to install.",
	route: "/extract-hashtags",
	category: "text",
});

export default function ToolPage() {
	const tool = getToolByRoute("/extract-hashtags");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="extract-hashtags" />
		</ToolLayout>
	);
}
