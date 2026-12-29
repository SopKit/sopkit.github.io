import { notFound } from "next/navigation";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { getToolByRoute } from "@/lib/tools";
import BaseConverter from "@/components/tools/shared/BaseConverter";
import { generateToolMetadata } from "@/lib/seo";

export const metadata = generateToolMetadata({
	name: "HEX to Binary Converter",
	description: "Convert hex to binary, four bits per digit, in groups of eight. See which bits of a mask or register are set, with 0x, lists and long values accepted.",
	route: "/hex-to-binary-converter",
	category: "developer",
});

export default async function ToolPage() {
	const tool = getToolByRoute("/hex-to-binary-converter");

	if (!tool) {
		return notFound();
	}

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<BaseConverter converterKind="hex-to-binary" />
		</ToolLayout>
	);
}
