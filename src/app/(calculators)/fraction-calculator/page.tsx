import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Fraction Calculator",
	description: "Add, subtract, multiply and divide fractions. Free Fraction Calculator on SopKit. Runs locally in your browser, with no signup and nothing to install.",
	route: "/fraction-calculator",
	category: "calculators",
});

export default function ToolPage() {
	const tool = getToolByRoute("/fraction-calculator");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="fraction-calculator" />
		</ToolLayout>
	);
}
