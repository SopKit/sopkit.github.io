import { notFound } from "next/navigation";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { getToolByRoute } from "@/lib/tools";
import ImageConverterTool from "@/components/tools/image/ImageConverterTool";
import { generateToolMetadata } from "@/lib/seo";

export const metadata = generateToolMetadata({
	name: "Image Converter",
	description: "Convert JPG, PNG, WebP, HEIC, AVIF, TIFF, SVG and more to JPG, PNG, WebP or BMP. Drop mixed files, set size and quality, and save them as a ZIP.",
	route: "/image-converter",
	category: "image",
});

export default async function ToolPage() {
	const tool = getToolByRoute("/image-converter");

	if (!tool) {
		return notFound();
	}

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<ImageConverterTool preset="image-converter" />
		</ToolLayout>
	);
}
