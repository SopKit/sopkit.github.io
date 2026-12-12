import { notFound } from "next/navigation";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import RemoveLineBreaksTool from "@/components/tools/text/RemoveLineBreaksTool";
import { getToolByRoute } from "@/lib/tools";
import { generateToolMetadata } from "@/lib/seo";

export const metadata = generateToolMetadata({
	name: "Remove Line Breaks",
	description: "Private Remove Line Breaks: privately process text content entirely in your browser. Most SopKit tools process on-device in your browser; tools that use a network service disclose it on the page. Free, instant, and secure.",
	route: "/remove-line-breaks",
	category: "text",
});

export default async function ToolPage() {
	const tool = getToolByRoute("/remove-line-breaks");

	if (!tool) {
		return notFound();
	}

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<RemoveLineBreaksTool />
		</ToolLayout>
	);
}
