import { notFound } from "next/navigation";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import BuiltInCalculators from "@/components/tools/built-ins/BuiltInCalculators";
import { getToolByRoute } from "@/lib/tools";
import { generateToolMetadata } from "@/lib/seo";

export const metadata = generateToolMetadata({
	name: "ROI Calculator",
	description: "Calculate return on investment with dividends or rent included, and the annualized rate for any holding period. Handles losses and shows the gain in money.",
	route: "/roi-calculator",
	category: "calculators",
});

export default async function ToolPage() {
	const tool = getToolByRoute("/roi-calculator");

	if (!tool) {
		return notFound();
	}

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<BuiltInCalculators kind="roi-calculator" />
		</ToolLayout>
	);
}
