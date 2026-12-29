import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Duplicate Word Finder",
	description: "Overused words and accidental doubles like “the the”. Free Duplicate Word Finder on SopKit. Runs locally in your browser, with no signup and nothing to install.",
	route: "/duplicate-word-finder",
	category: "text",
});

export default function ToolPage() {
	const tool = getToolByRoute("/duplicate-word-finder");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="duplicate-word-finder" />
		</ToolLayout>
	);
}
