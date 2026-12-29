import { notFound } from "next/navigation";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { getToolByRoute } from "@/lib/tools";
import { generateToolMetadata } from "@/lib/seo";
import ConcreteCalculator from "@/components/tools/calculators/ConcreteCalculator";

export const metadata = generateToolMetadata({
	name: "Concrete Calculator",
	description: "Work out concrete volume for slabs, footings, columns and steps, with bags or cement, sand and aggregate quantities for common mixes.",
	route: "/concrete-calculator",
	category: "calculators",
});

export default function ToolPage() {
	const tool = getToolByRoute("/concrete-calculator");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<ConcreteCalculator />
		</ToolLayout>
	);
}
