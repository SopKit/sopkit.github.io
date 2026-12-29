import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Paragraph Counter",
	description: "How many paragraphs, words per paragraph. Free Paragraph Counter on SopKit. Runs locally in your browser, with no signup and nothing to install.",
	route: "/paragraph-counter",
	category: "text",
});

export default function ToolPage() {
	const tool = getToolByRoute("/paragraph-counter");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="paragraph-counter" />
		</ToolLayout>
	);
}
