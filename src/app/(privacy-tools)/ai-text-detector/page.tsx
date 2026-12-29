import { notFound } from "next/navigation";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { getToolByRoute } from "@/lib/tools";
import { generateToolMetadata } from "@/lib/seo";
import PrivacyToolWrapper from "@/components/tools/privacy/PrivacyToolWrapper";

export const metadata = generateToolMetadata({
	name: "AI Phrase and Rhythm Counter",
	description: "Counts stock phrases and sentence lengths in your own draft. It cannot tell whether a person or an AI wrote a text, and it explains why.",
	route: "/ai-text-detector",
	category: "privacy-tools",
});

export default async function ToolPage() {
	const tool = getToolByRoute("/ai-text-detector");

	if (!tool) {
		return notFound();
	}

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<PrivacyToolWrapper toolId="ai-text-detector" />
		</ToolLayout>
	);
}
