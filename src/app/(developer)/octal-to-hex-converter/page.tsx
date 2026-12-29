import { notFound } from "next/navigation";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { getToolByRoute } from "@/lib/tools";
import BaseConverter from "@/components/tools/shared/BaseConverter";
import { generateToolMetadata } from "@/lib/seo";

export const metadata = generateToolMetadata({
	name: "Octal to HEX Converter",
	description: "Convert octal to hexadecimal and see the bits regrouped from threes into fours. Works for lists, escape codes such as \\033 and 16-bit words like 177777.",
	route: "/octal-to-hex-converter",
	category: "developer",
});

export default async function ToolPage() {
	const tool = getToolByRoute("/octal-to-hex-converter");

	if (!tool) {
		return notFound();
	}

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<BaseConverter converterKind="octal-to-hex" />
		</ToolLayout>
	);
}
