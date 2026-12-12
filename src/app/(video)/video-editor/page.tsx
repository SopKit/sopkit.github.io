import ToolLayout from "@/components/tools/shared/ToolLayout";
import VideoEditorTool from "@/components/tools/video/VideoEditorTool";
import { generateToolMetadata } from "@/lib/seo";

export const metadata = generateToolMetadata({
	name: "Video Editor",
	description: "Private Video Editor: privately process videos entirely in your browser. Most SopKit tools process on-device in your browser; tools that use a network service disclose it on the page. Free, instant, and secure.",
	route: "/video-editor",
	category: "video",
});

export default async function ToolPage() {
	const tool = { id: "video-editor", name: "Video Editor", description: "Trim, cut, and edit video clips directly in your browser. Our free Video Editor requires no software installation and supports all major formats.", route: "/video-editor", category: "video" };
	return (
		<>
			<ToolLayout breadcrumbs={[]} tool={tool}><VideoEditorTool /></ToolLayout>
		</>
	);
}
