import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "GeoJSON Points to CSV",
	description: "Convert GeoJSON point features to a CSV table. Free GeoJSON Points to CSV on SopKit. Runs locally in your browser, with no signup and nothing to install.",
	route: "/geojson-to-csv",
	category: "data",
});

export default function ToolPage() {
	const tool = getToolByRoute("/geojson-to-csv");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="geojson-to-csv" />
		</ToolLayout>
	);
}
