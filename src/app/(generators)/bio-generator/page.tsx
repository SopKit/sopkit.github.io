import { notFound } from "next/navigation";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { getToolByRoute } from "@/lib/tools";
import TextGeneratorTool from "@/components/tools/generators/TextGeneratorTool";
import { generateToolMetadata } from "@/lib/seo";

export const metadata = generateToolMetadata({
	name: "Bio Generator",
	description: "Privacy-friendly, browser-based bio generation. Run secure local processing in your browser with local-first processing for most tools and no data selling. No AI training on your data. Fast, safe, and free forever.",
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
			<TextGeneratorTool />
		</ToolLayout>
	);
}
