import { notFound } from "next/navigation";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { getToolByRoute } from "@/lib/tools";
import ImageConverterTool from "@/components/tools/image/ImageConverterTool";
import { generateToolMetadata } from "@/lib/seo";

export const metadata = generateToolMetadata({
	name: "JPG Converter",
	description: "Turn PNG, WebP, HEIC, AVIF, TIFF, SVG, GIF and BMP into JPG in one mixed batch. JFIF and JPEG files are renamed to .jpg without being compressed again.",
	route: "/jpg-converter",
	category: "image",
});

export default async function ToolPage() {
	const tool = getToolByRoute("/jpg-converter");

	if (!tool) {
		return notFound();
	}

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<ImageConverterTool preset="jpg-converter" />
		</ToolLayout>
	);
}
