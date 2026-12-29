import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Italic Text Generator",
	description: "𝘐𝘵𝘢𝘭𝘪𝘤 Unicode text that pastes anywhere. Free Italic Text Generator on SopKit. Runs locally in your browser, with no signup and nothing to install.",
	route: "/italic-text-generator",
	category: "text",
});

export default function ToolPage() {
	const tool = getToolByRoute("/italic-text-generator");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="italic-text-generator" />
		</ToolLayout>
	);
}
