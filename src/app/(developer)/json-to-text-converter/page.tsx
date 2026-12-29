import { notFound } from "next/navigation";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { getToolByRoute } from "@/lib/tools";
import BuiltInSerialization from "@/components/tools/built-ins/BuiltInSerialization";
import { generateToolMetadata } from "@/lib/seo";

export const metadata = generateToolMetadata({
	name: "JSON to Text Converter",
	description: "Turn JSON into readable plain text without brackets and quotes. Choose an indented outline, one line per value or the values alone, and save as .txt.",
	route: "/json-to-text-converter",
	category: "developer",
});

export default async function ToolPage() {
	const tool = getToolByRoute("/json-to-text-converter");

	if (!tool) {
		return notFound();
	}

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<BuiltInSerialization toolId="json-to-text-converter" />
		</ToolLayout>
	);
}
