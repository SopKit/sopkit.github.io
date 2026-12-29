import { notFound } from "next/navigation";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { getToolByRoute } from "@/lib/tools";
import BaseConverter from "@/components/tools/shared/BaseConverter";
import { generateToolMetadata } from "@/lib/seo";

export const metadata = generateToolMetadata({
	name: "Octal to Decimal Converter",
	description: "Convert octal to decimal with the powers of 8 written out. Handles lists, so chmod modes 644 and 755 become 420 and 493 for JSON and Kubernetes.",
	route: "/octal-to-decimal-converter",
	category: "developer",
});

export default async function ToolPage() {
	const tool = getToolByRoute("/octal-to-decimal-converter");

	if (!tool) {
		return notFound();
	}

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<BaseConverter converterKind="octal-to-decimal" />
		</ToolLayout>
	);
}
