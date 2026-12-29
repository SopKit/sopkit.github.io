import { notFound } from "next/navigation";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { getToolByRoute } from "@/lib/tools";
import BaseConverter from "@/components/tools/shared/BaseConverter";
import { generateToolMetadata } from "@/lib/seo";

export const metadata = generateToolMetadata({
	name: "HEX to Decimal Converter",
	description: "Convert hex to decimal with the working shown. Reads 0x, # and h notation, splits colour codes, and gives signed values for 8 to 64-bit numbers.",
	route: "/hex-to-decimal-converter",
	category: "developer",
});

export default async function ToolPage() {
	const tool = getToolByRoute("/hex-to-decimal-converter");

	if (!tool) {
		return notFound();
	}

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<BaseConverter converterKind="hex-to-decimal" />
		</ToolLayout>
	);
}
