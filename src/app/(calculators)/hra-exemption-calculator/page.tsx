import { notFound } from "next/navigation";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { getToolByRoute } from "@/lib/tools";
import { generateToolMetadata } from "@/lib/seo";
import HraExemptionCalculator from "@/components/tools/calculators/HraExemptionCalculator";

export const metadata = generateToolMetadata({
	name: "HRA Exemption Calculator",
	description: "Find how much of your HRA is tax-free under the old regime. Uses the three-limit rule and the eight cities at 50% from 2026-27, with each limit shown.",
	route: "/hra-exemption-calculator",
	category: "calculators",
});

export default function ToolPage() {
	const tool = getToolByRoute("/hra-exemption-calculator");

	if (!tool) {
		return notFound();
	}

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<HraExemptionCalculator />
		</ToolLayout>
	);
}
