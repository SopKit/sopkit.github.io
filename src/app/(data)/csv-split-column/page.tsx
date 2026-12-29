import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Column Splitter",
	description: "Split one column into several by a delimiter. Free Column Splitter on SopKit. Runs locally in your browser, with no signup and nothing to install.",
	route: "/csv-split-column",
	category: "data",
});

export default function ToolPage() {
	const tool = getToolByRoute("/csv-split-column");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="csv-split-column" />
		</ToolLayout>
	);
}
