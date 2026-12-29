import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "GeoJSON Validator",
	description: "Validate geographic JSON syntax and geometry structure. Free GeoJSON Validator on SopKit. Runs locally in your browser, with no signup and nothing to install.",
	route: "/geojson-validator",
	category: "data",
});

export default function ToolPage() {
	const tool = getToolByRoute("/geojson-validator");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="geojson-validator" />
		</ToolLayout>
	);
}
