import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Text Cleaner",
	description: "Trim, dedupe, sort and clean up messy text. Free Text Cleaner on SopKit. Runs locally in your browser, with no signup and nothing to install.",
	route: "/text-cleaner",
	category: "text",
});

export default function ToolPage() {
	const tool = getToolByRoute("/text-cleaner");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="text-cleaner" />
		</ToolLayout>
	);
}
