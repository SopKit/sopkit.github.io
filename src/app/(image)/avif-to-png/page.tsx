import { notFound } from "next/navigation";
import ImageConverterTool from "@/components/tools/image/ImageConverterTool";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "AVIF to PNG Converter",
	description: "Convert AVIF to PNG with the transparent background kept and no further loss. Best for logos and cut-outs: a photo grew 16 times in the test.",
	route: "/avif-to-png",
	category: "image",
});

export default function ToolPage() {
	const tool = getToolByRoute("/avif-to-png");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<ImageConverterTool preset="avif-to-png" />
		</ToolLayout>
	);
}
