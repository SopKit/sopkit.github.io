import { notFound } from "next/navigation";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { getToolByRoute } from "@/lib/tools";
import { generateToolMetadata } from "@/lib/seo";
import AsciiArtGeneratorTool from "@/components/tools/generators/AsciiArtGeneratorTool";

export const metadata = generateToolMetadata({
	name: "Ascii Art Generator",
	description: "Privacy-friendly, browser-based ascii art generation. Runs in your browser with no signup and no data selling. No AI training on your data. Free to use.",
	route: "/ascii-art-generator",
	category: "ascii-art-generator",
});


export default async function ToolPage() {
	const tool = getToolByRoute("/ascii-art-generator");

	if (!tool) {
		return notFound();
	}

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<AsciiArtGeneratorTool />
		</ToolLayout>
	);
}
