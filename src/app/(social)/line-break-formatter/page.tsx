import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Line Break Formatter",
	description: "Keep blank lines in Instagram and LinkedIn posts. Free Line Break Formatter on SopKit. Runs locally in your browser, with no signup and nothing to install.",
	route: "/line-break-formatter",
	category: "social",
});

export default function ToolPage() {
	const tool = getToolByRoute("/line-break-formatter");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="line-break-formatter" />
		</ToolLayout>
	);
}
