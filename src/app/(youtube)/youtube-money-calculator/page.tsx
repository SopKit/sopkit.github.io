import { notFound } from "next/navigation";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { getToolByRoute } from "@/lib/tools";
import YouTubeMoneyCalculatorTool from "@/components/tools/youtube/YouTubeMoneyCalculatorTool";
import { generateToolMetadata } from "@/lib/seo";

export const metadata = generateToolMetadata({
	name: "YouTube Money Calculator",
	description: "Private YouTube Money Calculator: privately generate YouTube content entirely in your browser. Most SopKit tools process on-device in your browser; tools that use a network service disclose it on the page. Free, instant, and secure.",
	route: "/youtube-money-calculator",
	category: "youtube",
});

export default async function ToolPage() {
	const tool = getToolByRoute("/youtube-money-calculator");

	if (!tool) {
		return notFound();
	}

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<YouTubeMoneyCalculatorTool />
		</ToolLayout>
	);
}
