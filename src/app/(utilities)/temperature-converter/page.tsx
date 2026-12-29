import { notFound } from "next/navigation";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { getToolByRoute } from "@/lib/tools";
import UniversalUnitConverter from "@/components/tools/built-ins/UniversalUnitConverter";
import { generateToolMetadata } from "@/lib/seo";

export const metadata = generateToolMetadata({
	name: "Temperature Converter",
	description: "Convert °C to °F and back, plus Kelvin and Rankine. Shows the formula, a table of oven and body temperatures, and refuses anything below absolute zero.",
	route: "/temperature-converter",
	category: "utilities",
});

export default async function ToolPage() {
	const tool = getToolByRoute("/temperature-converter");

	if (!tool) {
		return notFound();
	}

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<UniversalUnitConverter preset="temperature" />
		</ToolLayout>
	);
}
