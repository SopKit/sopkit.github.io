import { notFound } from "next/navigation";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { getToolByRoute } from "@/lib/tools";
import BuiltInSerialization from "@/components/tools/built-ins/BuiltInSerialization";
import { generateToolMetadata } from "@/lib/seo";

export const metadata = generateToolMetadata({
	name: "JSON to XML Converter",
	description: "Convert JSON to XML with attributes, namespaces and your own root tag. Lists every key that had to be renamed because XML does not allow it.",
	route: "/json-to-xml-converter",
	category: "developer",
});

export default async function ToolPage() {
	const tool = getToolByRoute("/json-to-xml-converter");

	if (!tool) {
		return notFound();
	}

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<BuiltInSerialization toolId="json-to-xml-converter" />
		</ToolLayout>
	);
}
