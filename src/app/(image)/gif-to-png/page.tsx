import { notFound } from "next/navigation";
import ImageConverterTool from "@/components/tools/image/ImageConverterTool";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "GIF to PNG Converter",
	description: "Convert GIF to PNG: save the first frame as a still picture, or every frame as a numbered PNG in a ZIP. Transparency is kept. Up to 500 frames.",
	route: "/gif-to-png",
	category: "image",
});

export default function ToolPage() {
	const tool = getToolByRoute("/gif-to-png");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<ImageConverterTool preset="gif-to-png" />
		</ToolLayout>
	);
}
