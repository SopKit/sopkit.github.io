import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "JavaScript Playground",
	description: "Run JavaScript with a console, no network access. Free JavaScript Playground on SopKit. Runs locally in your browser, with no signup and nothing to install.",
	route: "/javascript-playground",
	category: "developer",
});

export default function ToolPage() {
	const tool = getToolByRoute("/javascript-playground");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="javascript-playground" />
		</ToolLayout>
	);
}
