import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Ratio Calculator",
	description: "Simplify ratios and solve a : b = c : x. Free Ratio Calculator on SopKit. Runs locally in your browser, with no signup and nothing to install.",
	route: "/ratio-calculator",
	category: "calculators",
});

export default function ToolPage() {
	const tool = getToolByRoute("/ratio-calculator");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="ratio-calculator" />
		</ToolLayout>
	);
}
