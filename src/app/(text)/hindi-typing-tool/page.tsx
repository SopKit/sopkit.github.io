import { notFound } from "next/navigation";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { getToolByRoute } from "@/lib/tools";
import HindiTypingTool from "@/components/tools/text/HindiTypingTool";
import { generateToolMetadata } from "@/lib/seo";

export const metadata = generateToolMetadata({
	name: "Hindi Typing Tool",
	description: "Private Hindi Typing: privately process text content entirely in your browser. Most SopKit tools process on-device in your browser; tools that use a network service disclose it on the page. Free, instant, and secure.",
	route: "/hindi-typing-tool",
	category: "text",
});

export default async function ToolPage() {
	const tool = getToolByRoute("/hindi-typing-tool");

	if (!tool) {
		return notFound();
	}

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<HindiTypingTool />
		</ToolLayout>
	);
}
