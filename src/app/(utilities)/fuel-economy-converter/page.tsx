import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Fuel Economy Converter",
	description: "Convert US MPG, imperial MPG, liters per 100 km and other fuel economy units. Free Fuel Economy Converter on SopKit. Runs locally in your browser, no signup.",
	route: "/fuel-economy-converter",
	category: "utilities",
});

export default function ToolPage() {
	const tool = getToolByRoute("/fuel-economy-converter");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="fuel-economy-converter" />
		</ToolLayout>
	);
}
