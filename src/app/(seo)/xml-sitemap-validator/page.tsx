import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "XML Sitemap Validator",
	description: "Validate sitemap.xml, .gz and sitemap index files. See every error with its entry number: bad dates, relative URLs, unescaped &, wrong namespace, size limits.",
	route: "/xml-sitemap-validator",
	category: "seo",
});

export default function ToolPage() {
	const tool = getToolByRoute("/xml-sitemap-validator");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="xml-sitemap-validator" />
		</ToolLayout>
	);
}
