import { notFound } from "next/navigation";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { getToolByRoute } from "@/lib/tools";
import UniversalUnitConverter from "@/components/tools/built-ins/UniversalUnitConverter";
import { generateToolMetadata } from "@/lib/seo";

export const metadata = generateToolMetadata({
	name: "Power Converter",
	description: "Convert hp to kW, watts, PS and BTU/h. Lists mechanical, metric, electric and boiler horsepower separately, plus air conditioner tons in kW of cooling.",
	route: "/power-converter",
	category: "utilities",
});

export default async function ToolPage() {
	const tool = getToolByRoute("/power-converter");

	if (!tool) {
		return notFound();
	}

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<UniversalUnitConverter preset="power" />
		</ToolLayout>
	);
}
