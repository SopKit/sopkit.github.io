import { notFound } from "next/navigation";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { getToolByRoute } from "@/lib/tools";
import BaseConverter from "@/components/tools/shared/BaseConverter";
import { generateToolMetadata } from "@/lib/seo";

export const metadata = generateToolMetadata({
	name: "Octal to Text Converter",
	description: "Decode octal codes to text, including \\303\\251 escapes in Git file names. Reads lists, triples and mixed lines, and joins UTF-8 bytes into letters.",
	route: "/octal-to-text-converter",
	category: "developer",
});

export default async function ToolPage() {
	const tool = getToolByRoute("/octal-to-text-converter");

	if (!tool) {
		return notFound();
	}

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<BaseConverter converterKind="octal-to-text" />
		</ToolLayout>
	);
}
