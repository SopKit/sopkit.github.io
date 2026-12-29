import { notFound } from "next/navigation";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { getToolByRoute } from "@/lib/tools";
import BaseConverter from "@/components/tools/shared/BaseConverter";
import { generateToolMetadata } from "@/lib/seo";

export const metadata = generateToolMetadata({
	name: "Binary to Decimal Converter",
	description: "Convert binary to decimal and see the sum of place values step by step. Handles lists, two's complement from 8 to 64 bits and numbers of any length.",
	route: "/binary-to-decimal-converter",
	category: "developer",
});

export default async function ToolPage() {
	const tool = getToolByRoute("/binary-to-decimal-converter");

	if (!tool) {
		return notFound();
	}

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<BaseConverter converterKind="binary-to-decimal" />
		</ToolLayout>
	);
}
