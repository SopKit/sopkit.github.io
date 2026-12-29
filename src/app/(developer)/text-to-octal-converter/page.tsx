import { notFound } from "next/navigation";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { getToolByRoute } from "@/lib/tools";
import BaseConverter from "@/components/tools/shared/BaseConverter";
import { generateToolMetadata } from "@/lib/seo";

export const metadata = generateToolMetadata({
	name: "Text to Octal Converter",
	description: "Write text as three-digit octal codes, one for each UTF-8 byte. Fits \\ddd escapes in printf and shell scripts, and handles accents and emoji.",
	route: "/text-to-octal-converter",
	category: "developer",
});

export default async function ToolPage() {
	const tool = getToolByRoute("/text-to-octal-converter");

	if (!tool) {
		return notFound();
	}

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<BaseConverter converterKind="text-to-octal" />
		</ToolLayout>
	);
}
