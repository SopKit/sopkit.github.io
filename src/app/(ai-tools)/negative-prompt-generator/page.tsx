import { notFound } from "next/navigation";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import NegativePromptGenerator from "@/components/tools/ai/NegativePromptGenerator";
import { getToolByRoute } from "@/lib/tools";
import { generateToolMetadata } from "@/lib/seo";

export const metadata = generateToolMetadata({
	name: "Negative Prompt Generator",
	description: "Build a negative prompt from 34 common terms for hands, blur, text and framing. Copy it for Stable Diffusion, as Midjourney --no, or as positive words for FLUX.",
	route: "/negative-prompt-generator",
	category: "ai-tools",
});

export default async function ToolPage() {
	const tool = getToolByRoute("/negative-prompt-generator");

	if (!tool) {
		return notFound();
	}

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<NegativePromptGenerator />
		</ToolLayout>
	);
}
