import { notFound } from "next/navigation";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { getToolByRoute } from "@/lib/tools";
import { generateToolMetadata } from "@/lib/seo";
import PrivacyToolWrapper from "@/components/tools/privacy/PrivacyToolWrapper";

export const metadata = generateToolMetadata({
	name: "AI Image Label Checker",
	description: "Read the AI labels inside an image file: C2PA Content Credentials, IPTC source type and Stable Diffusion prompts. A missing label does not prove a real photo.",
	route: "/ai-image-detector",
	category: "privacy-tools",
});

export default async function ToolPage() {
	const tool = getToolByRoute("/ai-image-detector");

	if (!tool) {
		return notFound();
	}

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<PrivacyToolWrapper toolId="ai-image-detector" />
		</ToolLayout>
	);
}
