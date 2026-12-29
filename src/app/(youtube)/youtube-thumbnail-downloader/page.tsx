import { notFound } from "next/navigation";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import YoutubeThumbnailDownloader from "@/components/tools/youtube/YoutubeThumbnailDownloader";
import { getToolByRoute } from "@/lib/tools";
import { generateToolMetadata } from "@/lib/seo";

export const metadata = generateToolMetadata({
	name: "YouTube Thumbnail Downloader",
	description: "Show the thumbnails YouTube has stored for a video and save one. The largest is 1280 x 720, and older videos often have only smaller sizes.",
	route: "/youtube-thumbnail-downloader",
	category: "youtube",
});

export default async function ToolPage() {
	const tool = getToolByRoute("/youtube-thumbnail-downloader");

	if (!tool) {
		return notFound();
	}

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<YoutubeThumbnailDownloader />
		</ToolLayout>
	);
}
