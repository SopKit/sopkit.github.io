import { notFound } from "next/navigation";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { getToolByRoute } from "@/lib/tools";
import BaseConverter from "@/components/tools/shared/BaseConverter";
import { generateToolMetadata } from "@/lib/seo";

export const metadata = generateToolMetadata({
	name: "HEX to Text Converter",
	description: "Decode hex to readable text. Accepts spaces, colons, hyphens, 0x, \\x and % formats, reads UTF-8, and tells you when a digit is missing.",
	route: "/hex-to-text-converter",
	category: "developer",
});

export default async function ToolPage() {
	const tool = getToolByRoute("/hex-to-text-converter");

	if (!tool) {
		return notFound();
	}

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<BaseConverter converterKind="hex-to-text" />
		</ToolLayout>
	);
}
