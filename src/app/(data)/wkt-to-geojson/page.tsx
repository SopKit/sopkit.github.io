import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "WKT to GeoJSON",
	description: "Convert well-known text in WGS84 longitude and latitude to GeoJSON. Free WKT to GeoJSON on SopKit — Runs locally in your browser with most tools process on-device.",
	route: "/wkt-to-geojson",
	category: "data",
});

export default function ToolPage() {
	const tool = getToolByRoute("/wkt-to-geojson");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="wkt-to-geojson" />
		</ToolLayout>
	);
}
