import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "GeoJSON Coordinate Precision",
	description: "Round coordinates to a selected number of decimal places. Free GeoJSON Coordinate Precision on SopKit — Runs locally in your browser with most tools process on-device.",
	route: "/geojson-precision",
	category: "data",
});

export default function ToolPage() {
	const tool = getToolByRoute("/geojson-precision");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="geojson-precision" />
		</ToolLayout>
	);
}
