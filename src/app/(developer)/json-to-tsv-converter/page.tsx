import { notFound } from "next/navigation";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { getToolByRoute } from "@/lib/tools";
import BuiltInSerialization from "@/components/tools/built-ins/BuiltInSerialization";
import { generateToolMetadata } from "@/lib/seo";

export const metadata = generateToolMetadata({
	name: "JSON to TSV Converter",
	description: "Convert JSON to tab-separated rows and paste them into Excel or Google Sheets. Flattens nested fields and finds the list inside an API response.",
	route: "/json-to-tsv-converter",
	category: "developer",
});

export default async function ToolPage() {
	const tool = getToolByRoute("/json-to-tsv-converter");

	if (!tool) {
		return notFound();
	}

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<BuiltInSerialization toolId="json-to-tsv-converter" />
		</ToolLayout>
	);
}
