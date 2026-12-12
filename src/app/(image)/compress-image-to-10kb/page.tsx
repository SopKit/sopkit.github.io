import { notFound } from "next/navigation";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { getToolByRoute } from "@/lib/tools";
import ExamPhotoResizer from "@/components/tools/exam/ExamPhotoResizer";
import { generateToolMetadata } from "@/lib/seo";

export const metadata = generateToolMetadata({
	name: "Compress Image to 10KB",
	description: "Private Compress Image to 10KB: privately compress images entirely in your browser. Most SopKit tools process on-device in your browser; tools that use a network service disclose it on the page. Free, instant, and secure.",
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
