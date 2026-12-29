import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Quadratic Equation Solver",
	description: "Real and complex roots of ax² + bx + c. Free Quadratic Equation Solver on SopKit. Runs locally in your browser, with no signup and nothing to install.",
	route: "/quadratic-solver",
	category: "calculators",
});

export default function ToolPage() {
	const tool = getToolByRoute("/quadratic-solver");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="quadratic-solver" />
		</ToolLayout>
	);
}
