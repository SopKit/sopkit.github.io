import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "GeoJSON Coordinate Bounds",
	description: "Calculate longitude and latitude extrema for GeoJSON. Free GeoJSON Coordinate Bounds on SopKit — Runs locally in your browser with most tools process on-device.",
	route: "/geojson-bounds",
	category: "data",
});

export default function ToolPage() {
	const tool = getToolByRoute("/geojson-bounds");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="geojson-bounds" />
		</ToolLayout>
	);
}
