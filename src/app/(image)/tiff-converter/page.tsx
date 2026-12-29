import { notFound } from "next/navigation";
import ImageConverterTool from "@/components/tools/image/ImageConverterTool";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "TIFF to JPG and PNG Converter",
	description: "Convert TIFF to JPG or PNG and get every page as its own picture, or pick pages such as 1, 3-5. Opens fax, LZW and JPEG TIFFs and 600 DPI scans.",
	route: "/tiff-converter",
	category: "image",
});

export default function ToolPage() {
	const tool = getToolByRoute("/tiff-converter");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<ImageConverterTool preset="tiff-converter" />
		</ToolLayout>
	);
}
