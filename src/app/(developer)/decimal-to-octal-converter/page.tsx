import { notFound } from "next/navigation";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { getToolByRoute } from "@/lib/tools";
import BaseConverter from "@/components/tools/shared/BaseConverter";
import { generateToolMetadata } from "@/lib/seo";

export const metadata = generateToolMetadata({
	name: "Decimal to Octal Converter",
	description: "Convert decimal to octal with each division by 8 shown. Reads file modes such as 33188 or 420 as 100644 and 644, and pads to 8, 16, 32 or 64 bits.",
	route: "/decimal-to-octal-converter",
	category: "developer",
});

export default async function ToolPage() {
	const tool = getToolByRoute("/decimal-to-octal-converter");

	if (!tool) {
		return notFound();
	}

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<BaseConverter converterKind="decimal-to-octal" />
		</ToolLayout>
	);
}
