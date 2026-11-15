import { notFound } from "next/navigation";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { getToolByRoute } from "@/lib/tools";
import { generateToolMetadata } from "@/lib/seo";
import CagrCalculator from "@/components/tools/calculators/CagrCalculator";

export const metadata = generateToolMetadata({
	name: "CAGR Calculator",
	description: "Find the compound annual growth rate between two values over any number of years or between two dates, or project a value at a given CAGR.",
	route: "/cagr-calculator",
	category: "calculators",
});

export default function ToolPage() {
	const tool = getToolByRoute("/cagr-calculator");

	if (!tool) {
		return notFound();
	}

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<CagrCalculator />
		</ToolLayout>
	);
}
