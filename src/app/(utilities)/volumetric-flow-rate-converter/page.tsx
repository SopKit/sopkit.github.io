import { notFound } from "next/navigation";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { getToolByRoute } from "@/lib/tools";
import UniversalUnitConverter from "@/components/tools/built-ins/UniversalUnitConverter";
import { generateToolMetadata } from "@/lib/seo";

export const metadata = generateToolMetadata({
	name: "Flow Rate Converter",
	description: "Convert gpm to L/min, m³/h, CFM, cusec and MLD for pumps, showers, fans and dams. US and imperial gallons are kept apart. No SCFM correction.",
	route: "/volumetric-flow-rate-converter",
	category: "utilities",
});

export default async function ToolPage() {
	const tool = getToolByRoute("/volumetric-flow-rate-converter");

	if (!tool) {
		return notFound();
	}

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<UniversalUnitConverter preset="flowVolume" />
		</ToolLayout>
	);
}
