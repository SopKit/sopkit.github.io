import { notFound } from "next/navigation";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { getToolByRoute } from "@/lib/tools";
import ImageConverterTool from "@/components/tools/image/ImageConverterTool";
import { generateToolMetadata } from "@/lib/seo";

export const metadata = generateToolMetadata({
	name: "Image Converter",
	description: "Private Image Converter: privately convert images entirely in your browser. Most SopKit tools process on-device in your browser; tools that use a network service disclose it on the page. Free, instant, and secure.",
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
			<ImageConverterTool />
		</ToolLayout>
	);
}
