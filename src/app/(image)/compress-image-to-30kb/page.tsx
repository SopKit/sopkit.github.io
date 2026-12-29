import { notFound } from "next/navigation";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { getToolByRoute } from "@/lib/tools";
import ExamPhotoResizer from "@/components/tools/exam/ExamPhotoResizer";
import { generateToolMetadata } from "@/lib/seo";

export const metadata = generateToolMetadata({
	name: "Compress Image to 30KB",
	description: "Compress a photo to 30 KB or less as JPG. Set 213 × 213 pixels for the PAN card photo at UTIITSL, or let the page find the sharpest size that fits.",
	route: "/compress-image-to-30kb",
	category: "image",
});

export default async function ToolPage() {
	const tool = getToolByRoute("/compress-image-to-30kb");

	if (!tool) {
		return notFound();
	}

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<ExamPhotoResizer
				examName="30KB Limit"
				presetWidth={350}
				presetHeight={350}
				presetMinKb={5}
				presetMaxKb={30}
				showSignatureOption={false}
				disclaimer="Compress your images to exactly under 30KB for online form portals."
			/>
		</ToolLayout>
	);
}
