import { notFound } from "next/navigation";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { getToolByRoute } from "@/lib/tools";
import ImageConverterTool from "@/components/tools/image/ImageConverterTool";
import { generateToolMetadata } from "@/lib/seo";


export const metadata = generateToolMetadata({
	name: "WEBP to PNG Converter",
	description: "Convert WebP to PNG with transparency kept and no further quality loss. Expect larger files, about 14 times for a test photo. Add one file or many.",
	route: "/webp-to-png",
	category: "image",
});

export default function ToolPage() {
	const tool = getToolByRoute("/webp-to-png");

	if (!tool) {
		return notFound();
	}

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<ImageConverterTool preset="webp-to-png-converter" />
		</ToolLayout>
	);
}
