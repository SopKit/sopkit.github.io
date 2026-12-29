import { notFound } from "next/navigation";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { getToolByRoute } from "@/lib/tools";
import EmojiTextGeneratorTool from "@/components/tools/text/EmojiTextGeneratorTool";
import { generateToolMetadata } from "@/lib/seo";

export const metadata = generateToolMetadata({
	name: "Emoji Text Generator",
	description: "Draw a word in big letters made of emoji, or add claps, tiles and frames to a line. Shows how wide it is for a chat and its length on X.",
	route: "/emoji-text-generator",
	category: "text",
});

export default function ToolPage() {
	const tool = getToolByRoute("/emoji-text-generator");

	if (!tool) {
		return notFound();
	}

	return (
		<>
			<ToolLayout breadcrumbs={[]} tool={tool} showHireMe={true}>
				<EmojiTextGeneratorTool />
			</ToolLayout>
		</>
	);
}
