import { notFound } from "next/navigation";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { getToolByRoute } from "@/lib/tools";
import ImageConverterTool from "@/components/tools/image/ImageConverterTool";
import { generateToolMetadata } from "@/lib/seo";

export const metadata = generateToolMetadata({
	name: "JPG to WebP Converter",
	description: "Convert JPG to WebP for faster web pages. A 1.56 MB photo became 719.7 KB at quality 80. Each row shows what you saved, and warns when a file grew.",
	route: "/jpg-to-webp-converter",
	category: "image",
});

export default async function ToolPage() {
	const tool = getToolByRoute("/jpg-to-webp-converter");

	if (!tool) {
		return notFound();
	}

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<ImageConverterTool preset="jpg-to-webp-converter" />
		</ToolLayout>
	);
}
