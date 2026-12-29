import { notFound } from "next/navigation";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import AllUnitsConverter from "@/components/tools/units/AllUnitsConverter";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Unit Converter",
	description: "Convert length, weight, temperature, volume, speed, data, fuel economy, pressure and ten more quantities. Every unit of the kind is shown at once.",
	route: "/unit-converter",
	category: "utilities",
});

export default function ToolPage() {
	const tool = getToolByRoute("/unit-converter");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<AllUnitsConverter />
		</ToolLayout>
	);
}
