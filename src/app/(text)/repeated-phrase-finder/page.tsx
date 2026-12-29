import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Repeated Phrase Finder",
	description: "Phrases you used more than once. Free Repeated Phrase Finder on SopKit. Runs locally in your browser, with no signup and nothing to install.",
	route: "/repeated-phrase-finder",
	category: "text",
});

export default function ToolPage() {
	const tool = getToolByRoute("/repeated-phrase-finder");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="repeated-phrase-finder" />
		</ToolLayout>
	);
}
