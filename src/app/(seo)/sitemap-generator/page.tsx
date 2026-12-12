import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "XML Sitemap Generator",
	description: "Create a sitemap from page URLs and optional metadata. Free XML Sitemap Generator on SopKit — Runs locally in your browser with most tools process on-device.",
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
