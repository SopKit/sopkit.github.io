import { notFound } from "next/navigation";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { getToolByRoute } from "@/lib/tools";
import UniversalUnitConverter from "@/components/tools/built-ins/UniversalUnitConverter";
import { generateToolMetadata } from "@/lib/seo";

export const metadata = generateToolMetadata({
	name: "Weight Converter",
	description: "Convert kg to lb, lb to kg, stone, ounces, grams and tons. Reads 7 lb 11 oz as typed, and keeps troy ounces and US, UK and metric tons apart.",
	route: "/weight-converter",
	category: "utilities",
});

export default async function ToolPage() {
	const tool = getToolByRoute("/weight-converter");

	if (!tool) {
		return notFound();
	}

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<UniversalUnitConverter preset="mass" />
		</ToolLayout>
	);
}
