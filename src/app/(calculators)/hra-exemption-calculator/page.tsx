import { notFound } from "next/navigation";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { getToolByRoute } from "@/lib/tools";
import { generateToolMetadata } from "@/lib/seo";
import HraExemptionCalculator from "@/components/tools/calculators/HraExemptionCalculator";

export const metadata = generateToolMetadata({
	name: "HRA Exemption Calculator",
	description: "Work out how much of your house rent allowance is tax-exempt under the old regime, using the least-of-three rule and the FY 2026-27 city list.",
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
