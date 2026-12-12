import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Resource Hints Generator",
	description: "Generate preconnect, preload, prefetch and DNS-prefetch HTML tags. Free Resource Hints Generator on SopKit — Runs locally in your browser with most tools process on-device.",
	route: "/resource-hints-generator",
	category: "seo",
});

export default function ToolPage() {
	const tool = getToolByRoute("/resource-hints-generator");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="resource-hints-generator" />
		</ToolLayout>
	);
}
