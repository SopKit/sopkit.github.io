import { notFound } from "next/navigation";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { getToolByRoute } from "@/lib/tools";
import UrlParserTool from "@/components/tools/built-ins/UrlParserTool";
import { generateToolMetadata } from "@/lib/seo";

export const metadata = generateToolMetadata({
	name: "URL Parser",
	description: "Split a URL into scheme, host, port, path, query and fragment, with parameters decoded. Warns when a login name before @ hides the real site.",
	route: "/url-parser",
	category: "utilities",
});

export default async function ToolPage() {
	const tool = getToolByRoute("/url-parser");

	if (!tool) {
		return notFound();
	}

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<UrlParserTool />
		</ToolLayout>
	);
}
