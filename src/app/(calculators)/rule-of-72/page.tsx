import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Rule of 72",
	description: "Years for an investment to double. Free Rule of 72 on SopKit. Runs locally in your browser, with no signup and nothing to install.",
	route: "/rule-of-72",
	category: "calculators",
});

export default function ToolPage() {
	const tool = getToolByRoute("/rule-of-72");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="rule-of-72" />
		</ToolLayout>
	);
}
