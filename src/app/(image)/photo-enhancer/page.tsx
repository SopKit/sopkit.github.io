import { notFound } from "next/navigation";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { getToolByRoute } from "@/lib/tools";
import PhotoEnhancerTool from "@/components/tools/image/PhotoEnhancerTool";
import { generateToolMetadata } from "@/lib/seo";

export const metadata = generateToolMetadata({
	name: "Photo Enhancer",
	description: "Fix a dull or soft photo with Auto fix or six sliders, from brightness to real edge sharpening. Compare with the original and save at full size.",
	route: "/photo-enhancer",
	category: "image",
});

export default async function ToolPage() {
	const tool = getToolByRoute("/photo-enhancer");

	if (!tool) {
		return notFound();
	}

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<PhotoEnhancerTool />
		</ToolLayout>
	);
}
