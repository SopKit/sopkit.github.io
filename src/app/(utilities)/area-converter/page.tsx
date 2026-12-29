import { notFound } from "next/navigation";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import UniversalUnitConverter from "@/components/tools/built-ins/UniversalUnitConverter";
import { getToolByRoute } from "@/lib/tools";
import { generateToolMetadata } from "@/lib/seo";

export const metadata = generateToolMetadata({
	name: "Area Converter",
	description: "Convert sq ft to m², acres, hectares, cents and gunthas. Bigha and katha differ by state, so a separate box takes the local size in square feet.",
	route: "/area-converter",
	category: "utilities",
});

export default function ToolPage() {
	const tool = getToolByRoute("/area-converter");

	if (!tool) {
		return notFound();
	}

	return (
		<>
			<ToolLayout breadcrumbs={[]} tool={tool} showHireMe={true}>
				<UniversalUnitConverter preset="area" />
			</ToolLayout>
		</>
	);
}
