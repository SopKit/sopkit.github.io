import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "GeoJSON to WKT",
	description: "Convert WGS84 GeoJSON geometry to well-known text or CSV. Free GeoJSON to WKT on SopKit. Runs locally in your browser, with no signup and nothing to install.",
	route: "/geojson-to-wkt",
	category: "data",
});

export default function ToolPage() {
	const tool = getToolByRoute("/geojson-to-wkt");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="geojson-to-wkt" />
		</ToolLayout>
	);
}
