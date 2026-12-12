import { notFound } from "next/navigation";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { getToolByRoute } from "@/lib/tools";
import VttToSrtTool from "@/components/tools/text/VttToSrtTool";
import { generateToolMetadata } from "@/lib/seo";

export const metadata = generateToolMetadata({
	name: "Convert VTT to SRT",
	description: "Private Convert VTT to SRT: privately convert web data entirely in your browser. Most SopKit tools process on-device in your browser; tools that use a network service disclose it on the page. Free, instant, and secure.",
	route: "/convert-vtt-to-srt",
	category: "utilities",
});

export default async function ToolPage() {
	const tool = getToolByRoute("/convert-vtt-to-srt");

	if (!tool) {
		return notFound();
	}

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<VttToSrtTool />
		</ToolLayout>
	);
}
