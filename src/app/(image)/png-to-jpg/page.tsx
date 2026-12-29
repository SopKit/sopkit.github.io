import { notFound } from "next/navigation";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { getToolByRoute } from "@/lib/tools";
import ImageConverterTool from "@/components/tools/image/ImageConverterTool";
import { generateToolMetadata } from "@/lib/seo";


export const metadata = generateToolMetadata({
	name: "PNG to JPG Converter",
	description: "Convert PNG to JPG with a quality slider and your own color behind transparent areas. A 7.46 MB test photo became 1.40 MB; flat drawings can grow instead.",
	route: "/png-to-jpg",
	category: "image",
});

export default function ToolPage() {
	const tool = getToolByRoute("/png-to-jpg");

	if (!tool) {
		return notFound();
	}

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<ImageConverterTool preset="png-to-jpg-converter" />
		</ToolLayout>
	);
}
