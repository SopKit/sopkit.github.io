import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "KML to GeoJSON",
	description: "Convert supported KML placemarks and tracks to GeoJSON. Free KML to GeoJSON on SopKit. Runs locally in your browser, with no signup and nothing to install.",
	route: "/kml-to-geojson",
	category: "data",
});

export default function ToolPage() {
	const tool = getToolByRoute("/kml-to-geojson");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="kml-to-geojson" />
		</ToolLayout>
	);
}
