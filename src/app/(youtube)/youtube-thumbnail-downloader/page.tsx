import { notFound } from "next/navigation";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import YoutubeThumbnailDownloader from "@/components/tools/youtube/YoutubeThumbnailDownloader";
import { getToolByRoute } from "@/lib/tools";
import { generateToolMetadata } from "@/lib/seo";

export const metadata = generateToolMetadata({
	name: "Youtube Thumbnail Downloader",
	description: "Private Youtube Thumbnail Downloader: privately download YouTube content entirely in your browser. Most SopKit tools process on-device in your browser; tools that use a network service disclose it on the page. Free, instant, and secure.",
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
