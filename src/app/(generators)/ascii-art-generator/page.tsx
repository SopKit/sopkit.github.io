import { notFound } from "next/navigation";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { getToolByRoute } from "@/lib/tools";
import { generateToolMetadata } from "@/lib/seo";
import AsciiArtGeneratorTool from "@/components/tools/generators/AsciiArtGeneratorTool";

export const metadata = generateToolMetadata({
	name: "Image to ASCII Art Generator",
	description: "Turn a photo into ASCII art 20 to 200 characters wide. Separate output for light and dark backgrounds, four sign sets, and copy, text file or PNG.",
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
