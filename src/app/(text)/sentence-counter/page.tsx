import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Sentence Counter",
	description: "Sentences, average length and readability. Free Sentence Counter on SopKit. Runs locally in your browser, with no signup and nothing to install.",
	route: "/sentence-counter",
	category: "text",
});

export default function ToolPage() {
	const tool = getToolByRoute("/sentence-counter");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="sentence-counter" />
		</ToolLayout>
	);
}
