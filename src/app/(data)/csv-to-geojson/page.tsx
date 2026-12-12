import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "CSV to GeoJSON Points",
	description: "Convert latitude and longitude columns into point features. Free CSV to GeoJSON Points on SopKit — Runs locally in your browser with most tools process on-device.",
	route: "/csv-to-geojson",
	category: "data",
});

export default function ToolPage() {
	const tool = getToolByRoute("/csv-to-geojson");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="csv-to-geojson" />
		</ToolLayout>
	);
}
