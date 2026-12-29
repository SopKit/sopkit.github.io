import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Regex Splitter",
	description: "Split text on a regular expression. Free Regex Splitter on SopKit. Runs locally in your browser, with no signup and nothing to install.",
	route: "/regex-splitter",
	category: "developer",
});

export default function ToolPage() {
	const tool = getToolByRoute("/regex-splitter");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="regex-splitter" />
		</ToolLayout>
	);
}
