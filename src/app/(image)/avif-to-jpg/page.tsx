import { notFound } from "next/navigation";
import ImageConverterTool from "@/components/tools/image/ImageConverterTool";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "AVIF to JPG Converter",
	description: "Convert AVIF to JPG for editors and upload forms that do not accept .avif. A 566.8 KB test photo became 815 KB at quality 75. Batch and ZIP included.",
	route: "/avif-to-jpg",
	category: "image",
});

export default function ToolPage() {
	const tool = getToolByRoute("/avif-to-jpg");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<ImageConverterTool preset="avif-to-jpg" />
		</ToolLayout>
	);
}
