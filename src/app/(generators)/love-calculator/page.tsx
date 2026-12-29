import { notFound } from "next/navigation";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { getToolByRoute } from "@/lib/tools";
import { generateToolMetadata } from "@/lib/seo";
import LoveCalculator from "@/components/tools/calculators/LoveCalculator";

export const metadata = generateToolMetadata({
	name: "Love Calculator",
	description: "A party game: type two names and get a made-up score between 55 and 100, with a picture to share. The number comes from the letters, not from real people.",
	route: "/love-calculator",
	category: "generators",
});

export default async function ToolPage() {
	const tool = getToolByRoute("/love-calculator");

	if (!tool) {
		return notFound();
	}

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<LoveCalculator />
		</ToolLayout>
	);
}
