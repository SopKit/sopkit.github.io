import { notFound } from "next/navigation";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { getToolByRoute } from "@/lib/tools";
import BaseConverter from "@/components/tools/shared/BaseConverter";
import { generateToolMetadata } from "@/lib/seo";

export const metadata = generateToolMetadata({
	name: "Binary to Text Converter",
	description: "Decode binary to readable text. Paste 8-bit groups or one long row. ASCII, accents, Hindi and emoji work, and a missing bit is reported.",
	route: "/binary-to-text-converter",
	category: "developer",
});

export default async function ToolPage() {
	const tool = getToolByRoute("/binary-to-text-converter");

	if (!tool) {
		return notFound();
	}

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<BaseConverter converterKind="binary-to-text" />
		</ToolLayout>
	);
}
