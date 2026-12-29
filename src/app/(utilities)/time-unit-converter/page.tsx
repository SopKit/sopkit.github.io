import { notFound } from "next/navigation";
import UniversalUnitConverter from "@/components/tools/built-ins/UniversalUnitConverter";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Time Unit Converter",
	description: "Convert minutes to hours, seconds to days and ms to seconds, up to centuries. Splits any duration into d, h, min, s and says which year length it uses.",
	route: "/time-unit-converter",
	category: "utilities",
});

export default function ToolPage() {
	const tool = getToolByRoute("/time-unit-converter");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<UniversalUnitConverter preset="time" />
		</ToolLayout>
	);
}
