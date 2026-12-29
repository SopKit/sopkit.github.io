import { notFound } from "next/navigation";
import UnitPriceCalculator from "@/components/tools/calculators/UnitPriceCalculator";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Unit Price Comparison",
	description: "Which pack is better value per gram, ml or piece. Free Unit Price Comparison on SopKit. Runs locally in your browser, with no signup and nothing to install.",
	route: "/unit-price",
	category: "calculators",
});

export default function ToolPage() {
	const tool = getToolByRoute("/unit-price");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<UnitPriceCalculator />
		</ToolLayout>
	);
}
