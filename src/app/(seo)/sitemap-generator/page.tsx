import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "XML Sitemap Generator",
	description: "Paste page URLs, with a date for each if you like, and get a valid sitemap.xml. Escapes &, checks dates and splits lists over 50,000 URLs with an index file.",
	route: "/sitemap-generator",
	category: "seo",
});

export default function ToolPage() {
	const tool = getToolByRoute("/sitemap-generator");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="sitemap-generator" />
		</ToolLayout>
	);
}
