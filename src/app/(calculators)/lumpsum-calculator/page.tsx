import { notFound } from "next/navigation";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { getToolByRoute } from "@/lib/tools";
import { generateToolMetadata } from "@/lib/seo";
import LumpsumCalculator from "@/components/tools/calculators/LumpsumCalculator";

export const metadata = generateToolMetadata({
	name: "Lumpsum Calculator",
	description: "Project the value of a one-time investment, adjust it for inflation, and compare it with putting the same money in month by month.",
	route: "/lumpsum-calculator",
	category: "calculators",
});

export default function ToolPage() {
	const tool = getToolByRoute("/lumpsum-calculator");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<LumpsumCalculator />
		</ToolLayout>
	);
}
