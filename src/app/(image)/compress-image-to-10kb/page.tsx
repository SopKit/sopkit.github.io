import { notFound } from "next/navigation";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { getToolByRoute } from "@/lib/tools";
import ExamPhotoResizer from "@/components/tools/exam/ExamPhotoResizer";
import { generateToolMetadata } from "@/lib/seo";

export const metadata = generateToolMetadata({
	name: "Compress Image to 10KB",
	description: "Bring a signature or photo to 10,000 bytes or less as a JPG. See the pixels that remain, or fix the size, such as 354 × 157 for a PAN signature.",
	route: "/compress-image-to-10kb",
	category: "image",
});

export default async function ToolPage() {
	const tool = getToolByRoute("/compress-image-to-10kb");

	if (!tool) {
		return notFound();
	}

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<ExamPhotoResizer
				examName="10KB Limit"
				presetWidth={350}
				presetHeight={350}
				presetMinKb={2}
				presetMaxKb={10}
				showSignatureOption={false}
				disclaimer="Compress your images to exactly under 10KB for online form portals."
			/>
		</ToolLayout>
	);
}
