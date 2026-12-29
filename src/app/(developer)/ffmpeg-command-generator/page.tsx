import { notFound } from "next/navigation";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import FfmpegCommandGenerator from "@/components/tools/developer/FfmpegCommandGenerator";
import { getToolByRoute } from "@/lib/tools";
import { generateToolMetadata } from "@/lib/seo";

export const metadata = generateToolMetadata({
	name: "FFmpeg Command Generator",
	description:
		"Get a ready FFmpeg command to compress, trim, convert, join or resize video, extract audio or make a GIF. Every flag explained, tested with FFmpeg 8.",
	route: "/ffmpeg-command-generator",
	category: "developer",
});

export default async function ToolPage() {
	const tool = getToolByRoute("/ffmpeg-command-generator");

	if (!tool) {
		return notFound();
	}

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<FfmpegCommandGenerator />
		</ToolLayout>
	);
}
