import { notFound } from "next/navigation";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { getToolByRoute } from "@/lib/tools";
import AIVoiceGeneratorTool from "@/components/tools/generators/AIVoiceGeneratorTool";
import { generateToolMetadata } from "@/lib/seo";

export const metadata = generateToolMetadata({
	name: "AI Voice Generator",
	description: "Privacy-friendly, browser-based ai voice generation. Runs in your browser with no signup and no data selling. No AI training on your data. Free to use.",
	route: "/ai-voice-generator",
	category: "generators",
});

export default async function ToolPage() {
	const tool = getToolByRoute("/ai-voice-generator");

	if (!tool) {
		return notFound();
	}

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<AIVoiceGeneratorTool />
		</ToolLayout>
	);
}
