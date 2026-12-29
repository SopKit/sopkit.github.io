import { notFound } from "next/navigation";
import ImageConverterTool from "@/components/tools/image/ImageConverterTool";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "HEIC to JPG Converter",
	description: "Convert iPhone HEIC photos to JPG, PNG or WebP in your browser. Colors stay true, photos come out upright, and GPS data is left out unless you keep it.",
	route: "/heic-converter",
	category: "image",
});

export default function ToolPage() {
	const tool = getToolByRoute("/heic-converter");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<ImageConverterTool preset="heic-converter" />
		</ToolLayout>
	);
}
