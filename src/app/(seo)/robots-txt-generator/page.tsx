import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "robots.txt Generator",
	description: "Build a robots.txt file with crawler rules and sitemap URLs. Free robots.txt Generator on SopKit — Runs locally in your browser with most tools process on-device.",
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
