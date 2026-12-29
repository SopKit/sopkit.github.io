import { notFound } from "next/navigation";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { getToolByRoute } from "@/lib/tools";
import BaseConverter from "@/components/tools/shared/BaseConverter";
import { generateToolMetadata } from "@/lib/seo";

export const metadata = generateToolMetadata({
	name: "ASCII to Text Converter",
	description: "Turn ASCII codes such as 72 101 108 108 111 into text. Reads spaces, commas, HTML codes and joined digits, and handles Unicode numbers above 127.",
	route: "/ascii-to-text-converter",
	category: "developer",
});

export default async function ToolPage() {
	const tool = getToolByRoute("/ascii-to-text-converter");

	if (!tool) {
		return notFound();
	}

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<BaseConverter converterKind="ascii-to-text" />
		</ToolLayout>
	);
}
