import { notFound } from "next/navigation";
import CaptionSpacing from "@/components/tools/social/CaptionSpacing";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Instagram Line Break Generator",
	description: "Keep paragraphs apart in Instagram captions and bios. Removes hidden spaces, holds empty lines open and moves hashtags to the last line.",
	route: "/line-break-formatter",
	category: "social",
});

export default function ToolPage() {
	const tool = getToolByRoute("/line-break-formatter");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<CaptionSpacing />
		</ToolLayout>
	);
}
