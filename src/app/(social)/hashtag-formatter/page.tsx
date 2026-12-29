import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Hashtag Formatter",
	description: "Turn words into clean, unique #CamelCase hashtags. Free Hashtag Formatter on SopKit. Runs locally in your browser, with no signup and nothing to install.",
	route: "/hashtag-formatter",
	category: "social",
});

export default function ToolPage() {
	const tool = getToolByRoute("/hashtag-formatter");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="hashtag-formatter" />
		</ToolLayout>
	);
}
