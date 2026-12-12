import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "dot.case",
	description: "Convert text to dot.case. Runs locally in your browser with most tools process on-device. Fast, free, and no signup needed.",
	route: "/dot-case",
	category: "text",
});

export default function ToolPage() {
	const tool = getToolByRoute("/dot-case");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="dot-case" />
		</ToolLayout>
	);
}
