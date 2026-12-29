import { notFound } from "next/navigation";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { getToolByRoute } from "@/lib/tools";
import { generateToolMetadata } from "@/lib/seo";
import PpfCalculator from "@/components/tools/calculators/PpfCalculator";

export const metadata = generateToolMetadata({
	name: "PPF Calculator",
	description: "Calculate the PPF maturity amount at 7.1% for 15 to 30 years. Compare paying by 5 April, monthly or in March, with interest and balance for every year.",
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
