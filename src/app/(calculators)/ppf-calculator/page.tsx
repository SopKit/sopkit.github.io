import { notFound } from "next/navigation";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { getToolByRoute } from "@/lib/tools";
import { generateToolMetadata } from "@/lib/seo";
import PpfCalculator from "@/components/tools/calculators/PpfCalculator";

export const metadata = generateToolMetadata({
	name: "PPF Calculator",
	description: "Project your Public Provident Fund maturity value from a yearly deposit and the current rate, with 5-year extensions and a year-by-year table.",
	route: "/ppf-calculator",
	category: "calculators",
});

export default function ToolPage() {
	const tool = getToolByRoute("/ppf-calculator");

	if (!tool) {
		return notFound();
	}

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<PpfCalculator />
		</ToolLayout>
	);
}
