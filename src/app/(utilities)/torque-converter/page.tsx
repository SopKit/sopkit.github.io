import { notFound } from "next/navigation";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { getToolByRoute } from "@/lib/tools";
import UniversalUnitConverter from "@/components/tools/built-ins/UniversalUnitConverter";
import { generateToolMetadata } from "@/lib/seo";

export const metadata = generateToolMetadata({
	name: "Torque Unit Converter",
	description: "Convert N·m to ft-lb, in-lb, kg-cm and kg-m for wrench settings, servos and motors. 100 N·m is 73.8 ft-lb. Not about automatic gearbox parts.",
	route: "/torque-converter",
	category: "utilities",
});

export default async function ToolPage() {
	const tool = getToolByRoute("/torque-converter");

	if (!tool) {
		return notFound();
	}

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<UniversalUnitConverter preset="torque" />
		</ToolLayout>
	);
}
