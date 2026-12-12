import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Statistics Calculator",
	description: "Mean, median, mode, standard deviation, percentiles and outliers. Free Statistics Calculator on SopKit — Runs locally in your browser with most tools process on-device.",
	route: "/statistics-calculator",
	category: "data",
});

export default function ToolPage() {
	const tool = getToolByRoute("/statistics-calculator");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="statistics-calculator" />
		</ToolLayout>
	);
}
