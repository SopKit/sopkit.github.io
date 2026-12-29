import { notFound } from "next/navigation";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { getToolByRoute } from "@/lib/tools";
import BaseConverter from "@/components/tools/shared/BaseConverter";
import { generateToolMetadata } from "@/lib/seo";

export const metadata = generateToolMetadata({
	name: "Decimal to Binary Converter",
	description: "Convert decimal to binary with every division and remainder shown. Leading zeros for 8 to 64 bits, two's complement for negatives, IP address parts.",
	route: "/decimal-to-binary-converter",
	category: "developer",
});

export default async function ToolPage() {
	const tool = getToolByRoute("/decimal-to-binary-converter");

	if (!tool) {
		return notFound();
	}

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<BaseConverter converterKind="decimal-to-binary" />
		</ToolLayout>
	);
}
