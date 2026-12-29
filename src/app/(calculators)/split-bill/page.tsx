import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Split Bill Calculator",
	description: "Split a bill and tip between people. Free Split Bill Calculator on SopKit. Runs locally in your browser, with no signup and nothing to install.",
	route: "/split-bill",
	category: "calculators",
});

export default function ToolPage() {
	const tool = getToolByRoute("/split-bill");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="split-bill" />
		</ToolLayout>
	);
}
