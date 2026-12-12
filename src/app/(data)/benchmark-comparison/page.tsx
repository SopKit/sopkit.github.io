import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Benchmark Comparison",
	description: "Compare medians, means and percentile timings from two sets of runs. Free Benchmark Comparison on SopKit — Runs locally in your browser with most tools process on-device.",
	route: "/benchmark-comparison",
	category: "data",
});

export default function ToolPage() {
	const tool = getToolByRoute("/benchmark-comparison");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="benchmark-comparison" />
		</ToolLayout>
	);
}
