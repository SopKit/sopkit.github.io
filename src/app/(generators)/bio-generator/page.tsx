import { notFound } from "next/navigation";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { getToolByRoute } from "@/lib/tools";
import BioGeneratorTool from "@/components/tools/generators/BioGeneratorTool";
import { generateToolMetadata } from "@/lib/seo";

export const metadata = generateToolMetadata({
	name: "Social Media Bio Generator",
	description: "Turn six facts about you into eight bios for Instagram, TikTok, X or Bluesky, cut to each character limit. Your words only, nothing invented.",
	route: "/bio-generator",
	category: "generators",
});

export default async function ToolPage() {
	const tool = getToolByRoute("/bio-generator");

	if (!tool) {
		return notFound();
	}

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<BioGeneratorTool />
		</ToolLayout>
	);
}
