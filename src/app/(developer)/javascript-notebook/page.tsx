import { notFound } from "next/navigation";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { getToolByRoute } from "@/lib/tools";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import { generateToolMetadata } from "@/lib/seo";


export const metadata = generateToolMetadata({
	name: "JavaScript Notebook",
	description: "Run JavaScript in cells that share variables, with results, tables and await. The code runs in a closed frame; save it as .js, .json or a link.",
	route: "/javascript-notebook",
	category: "developer",
});

export default function ToolPage() {
	const tool = getToolByRoute("/javascript-notebook");

	if (!tool) {
		return notFound();
	}

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId={tool.id} />
		</ToolLayout>
	);
}
