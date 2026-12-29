import { notFound } from "next/navigation";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { getToolByRoute } from "@/lib/tools";
import ExamPhotoResizer from "@/components/tools/exam/ExamPhotoResizer";
import { generateToolMetadata } from "@/lib/seo";

export const metadata = generateToolMetadata({
	name: "Compress Image to 100KB",
	description: "Reduce photos, scans and signatures to 100 KB or less as JPG. A detailed iPhone photo kept 630 × 839 pixels in our test. A minimum KB can be set too.",
	route: "/compress-image-to-100kb",
	category: "image",
});

export default async function ToolPage() {
	const tool = getToolByRoute("/compress-image-to-100kb");

	if (!tool) {
		return notFound();
	}

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<ExamPhotoResizer
				examName="100KB Limit"
				presetWidth={600}
				presetHeight={600}
				presetMinKb={10}
				presetMaxKb={100}
				showSignatureOption={false}
				disclaimer="Compress your images to exactly under 100KB for online form portals."
			/>
		</ToolLayout>
	);
}
