import { notFound } from "next/navigation";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { getToolByRoute } from "@/lib/tools";
import BaseConverter from "@/components/tools/shared/BaseConverter";
import { generateToolMetadata } from "@/lib/seo";

export const metadata = generateToolMetadata({
	name: "Octal to Binary Converter",
	description: "Convert octal to binary, three bits for each digit, shown one by one. See what chmod modes such as 640, 2775 or a umask of 022 mean bit by bit.",
	route: "/octal-to-binary-converter",
	category: "developer",
});

export default async function ToolPage() {
	const tool = getToolByRoute("/octal-to-binary-converter");

	if (!tool) {
		return notFound();
	}

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<BaseConverter converterKind="octal-to-binary" />
		</ToolLayout>
	);
}
