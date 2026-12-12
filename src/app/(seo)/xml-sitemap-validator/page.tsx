import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "XML Sitemap Validator",
	description: "Check sitemap structure, URL scope and size limits. Free XML Sitemap Validator on SopKit — Runs locally in your browser with most tools process on-device.",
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
