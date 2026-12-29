import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Markup Calculator",
	description: "Selling price from cost and markup. Free Markup Calculator on SopKit. Runs locally in your browser, with no signup and nothing to install.",
	route: "/markup-calculator",
	category: "business",
});

export default function ToolPage() {
	const tool = getToolByRoute("/markup-calculator");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="markup-calculator" />
		</ToolLayout>
	);
}
