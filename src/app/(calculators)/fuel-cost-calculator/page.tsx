import { notFound } from "next/navigation";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import BuiltInCalculators from "@/components/tools/built-ins/BuiltInCalculators";
import { getToolByRoute } from "@/lib/tools";
import { generateToolMetadata } from "@/lib/seo";

export const metadata = generateToolMetadata({
	name: "Fuel Cost Calculator",
	description: "Work out the fuel and money for a drive from distance, mileage and price. For km and litres or miles and gallons, with return trip and a split by person.",
	route: "/fuel-cost-calculator",
	category: "calculators",
});

export default async function ToolPage() {
	const tool = getToolByRoute("/fuel-cost-calculator");

	if (!tool) {
		return notFound();
	}

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<BuiltInCalculators kind="fuel-cost-calculator" />
		</ToolLayout>
	);
}
