import { notFound } from "next/navigation";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { getToolByRoute } from "@/lib/tools";
import UniversalUnitConverter from "@/components/tools/built-ins/UniversalUnitConverter";
import { generateToolMetadata } from "@/lib/seo";

export const metadata = generateToolMetadata({
	name: "Voltage Unit Converter",
	description: "Convert mV to V, V to kV and µV to mV. A unit converter for readings and datasheets: it cannot turn 110 V into 220 V, which takes a transformer.",
	route: "/voltage-converter",
	category: "utilities",
});

export default async function ToolPage() {
	const tool = getToolByRoute("/voltage-converter");

	if (!tool) {
		return notFound();
	}

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<UniversalUnitConverter preset="voltage" />
		</ToolLayout>
	);
}
