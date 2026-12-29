import { notFound } from "next/navigation";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import AspectRatioCalculator from "@/components/tools/units/AspectRatioCalculator";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Aspect Ratio Calculator",
	description: "Calculate and scale dimensions by ratio. Free Aspect Ratio Calculator on SopKit. Runs locally in your browser, with no signup and nothing to install.",
	route: "/aspect-ratio",
	category: "utilities",
});

export default function ToolPage() {
	const tool = getToolByRoute("/aspect-ratio");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<AspectRatioCalculator />
		</ToolLayout>
	);
}
