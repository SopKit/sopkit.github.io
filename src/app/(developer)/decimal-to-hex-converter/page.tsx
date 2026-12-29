import { notFound } from "next/navigation";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { getToolByRoute } from "@/lib/tools";
import BaseConverter from "@/components/tools/shared/BaseConverter";
import { generateToolMetadata } from "@/lib/seo";

export const metadata = generateToolMetadata({
	name: "Decimal to HEX Converter",
	description: "Convert decimal to hex with leading zeros for bytes and colours. Turns negative Windows error codes into their 32-bit hex form and shows each division.",
	route: "/decimal-to-hex-converter",
	category: "developer",
});

export default async function ToolPage() {
	const tool = getToolByRoute("/decimal-to-hex-converter");

	if (!tool) {
		return notFound();
	}

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<BaseConverter converterKind="decimal-to-hex" />
		</ToolLayout>
	);
}
