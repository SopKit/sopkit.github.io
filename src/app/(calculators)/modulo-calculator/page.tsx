import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Modulo Calculator",
	description: "Modulo vs. remainder, and the integer quotient. Free Modulo Calculator on SopKit. Runs locally in your browser, with no signup and nothing to install.",
	route: "/modulo-calculator",
	category: "calculators",
});

export default function ToolPage() {
	const tool = getToolByRoute("/modulo-calculator");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="modulo-calculator" />
		</ToolLayout>
	);
}
