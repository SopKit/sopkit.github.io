import { notFound } from "next/navigation";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { getToolByRoute } from "@/lib/tools";
import ImageConverterTool from "@/components/tools/image/ImageConverterTool";
import { generateToolMetadata } from "@/lib/seo";


export const metadata = generateToolMetadata({
	name: "JPG to PNG Converter",
	description: "Convert JPG to PNG for editing or for programs that accept only PNG. Photos come out upright and lose nothing more, but expect about six times the size.",
	route: "/jpg-to-png",
	category: "image",
});

export default function ToolPage() {
	const tool = getToolByRoute("/jpg-to-png");

	if (!tool) {
		return notFound();
	}

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<ImageConverterTool preset="jpg-to-png-converter" />
		</ToolLayout>
	);
}
