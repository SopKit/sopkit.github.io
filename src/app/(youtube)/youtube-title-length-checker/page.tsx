import { notFound } from "next/navigation";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { getToolByRoute } from "@/lib/tools";
import YouTubeTitleLengthCheckerTool from "@/components/tools/youtube/YouTubeTitleLengthCheckerTool";
import { generateToolMetadata } from "@/lib/seo";

export const metadata = generateToolMetadata({
	name: "YouTube Title Length Checker",
	description: "Count a YouTube title against the 100 character limit, see where it is cut off, and convert it to title case or sentence case.",
	route: "/youtube-title-length-checker",
	category: "youtube",
});

export default async function ToolPage() {
	const tool = getToolByRoute("/youtube-title-length-checker");

	if (!tool) {
		return notFound();
	}

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<YouTubeTitleLengthCheckerTool />
		</ToolLayout>
	);
}
