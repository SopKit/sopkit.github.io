import { notFound } from "next/navigation";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { getToolByRoute } from "@/lib/tools";
import UniversalUnitConverter from "@/components/tools/built-ins/UniversalUnitConverter";
import { generateToolMetadata } from "@/lib/seo";

export const metadata = generateToolMetadata({
	name: "Speed Converter",
	description: "Convert km/h to mph, knots, m/s, ft/s and ft/min together. 100 km/h is 62.1 mph. Includes a table of speed limits and wind speeds. No Mach numbers.",
	route: "/speed-converter",
	category: "utilities",
});

export default async function ToolPage() {
	const tool = getToolByRoute("/speed-converter");

	if (!tool) {
		return notFound();
	}

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<UniversalUnitConverter preset="speed" />
		</ToolLayout>
	);
}
