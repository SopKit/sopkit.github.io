import { notFound } from "next/navigation";
import ImageConverterTool from "@/components/tools/image/ImageConverterTool";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "BMP to PNG Converter",
	description: "Convert BMP to PNG without changing a pixel. Flat graphics can shrink by 99%, photos by about a third. Opens 1, 8, 24 and 32-bit and RLE bitmaps.",
	route: "/bmp-to-png",
	category: "image",
});

export default function ToolPage() {
	const tool = getToolByRoute("/bmp-to-png");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<ImageConverterTool preset="bmp-to-png" />
		</ToolLayout>
	);
}
