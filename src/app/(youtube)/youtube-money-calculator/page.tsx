import { notFound } from "next/navigation";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { getToolByRoute } from "@/lib/tools";
import YouTubeMoneyCalculatorTool from "@/components/tools/youtube/YouTubeMoneyCalculatorTool";
import { generateToolMetadata } from "@/lib/seo";

export const metadata = generateToolMetadata({
	name: "YouTube Money Calculator",
	description: "Turn views into a range of YouTube earnings from a low and a high RPM or CPM. Shorts have their own rates, and every assumption is shown.",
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
