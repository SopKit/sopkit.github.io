import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Ratio Calculator",
	description: "Simplify a ratio, find the missing number of a proportion, or split an amount in a ratio. Takes decimals and fractions, and shows the working.",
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
