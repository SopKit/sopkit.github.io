import { notFound } from "next/navigation";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { getToolByRoute } from "@/lib/tools";
import ImageConverterTool from "@/components/tools/image/ImageConverterTool";
import { generateToolMetadata } from "@/lib/seo";


export const metadata = generateToolMetadata({
	name: "SVG to PNG Converter",
	description: "Convert SVG to PNG with a transparent background. Pick 2, 4 or 8 times the size or an exact width, and the drawing is rendered fresh, so edges stay sharp.",
	route: "/svg-to-png",
	category: "image",
});

export default function ToolPage() {
	const tool = getToolByRoute("/svg-to-png");

	if (!tool) {
		return notFound();
	}

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<ImageConverterTool preset="svg-to-png-converter" />
		</ToolLayout>
	);
}
