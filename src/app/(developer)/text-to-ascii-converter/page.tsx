import { notFound } from "next/navigation";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { getToolByRoute } from "@/lib/tools";
import BaseConverter from "@/components/tools/shared/BaseConverter";
import { generateToolMetadata } from "@/lib/seo";

export const metadata = generateToolMetadata({
	name: "Text to ASCII Converter",
	description: "See the ASCII code of every character in a text, in decimal with hex, binary and octal beside it. Characters above 127 are named and get Unicode numbers.",
	route: "/text-to-ascii-converter",
	category: "developer",
});

export default async function ToolPage() {
	const tool = getToolByRoute("/text-to-ascii-converter");

	if (!tool) {
		return notFound();
	}

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<BaseConverter converterKind="text-to-ascii" />
		</ToolLayout>
	);
}
