import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "robots.txt Generator",
	description: "Create a robots.txt file: block folders, allow exceptions, add your sitemap and choose what AI training and AI search crawlers may read. Runs in your browser.",
	route: "/robots-txt-generator",
	category: "seo",
});

export default function ToolPage() {
	const tool = getToolByRoute("/robots-txt-generator");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="robots-txt-generator" />
		</ToolLayout>
	);
}
