import { notFound } from "next/navigation";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { getToolByRoute } from "@/lib/tools";
import { generateToolMetadata } from "@/lib/seo";
import StepUpSipCalculator from "@/components/tools/calculators/StepUpSipCalculator";

export const metadata = generateToolMetadata({
	name: "Step-Up SIP Calculator",
	description: "Project a SIP whose monthly amount rises every year by a fixed percentage, and compare it with a flat SIP of the same starting amount.",
	route: "/step-up-sip-calculator",
	category: "calculators",
});

export default function ToolPage() {
	const tool = getToolByRoute("/step-up-sip-calculator");

	if (!tool) {
		return notFound();
	}

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<StepUpSipCalculator />
		</ToolLayout>
	);
}
