import { notFound } from "next/navigation";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { getToolByRoute } from "@/lib/tools";
import ImageConverterTool from "@/components/tools/image/ImageConverterTool";
import { generateToolMetadata } from "@/lib/seo";


export const metadata = generateToolMetadata({
	name: "WEBP to JPG Converter",
	description: "Convert WebP pictures to JPG that opens in any program. Set the quality, choose the color behind transparent areas, and convert one file or a full batch.",
	route: "/webp-to-jpg",
	category: "image",
});

export default function ToolPage() {
	const tool = getToolByRoute("/webp-to-jpg");

	if (!tool) {
		return notFound();
	}

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<ImageConverterTool preset="webp-to-jpg-converter" />
		</ToolLayout>
	);
}
