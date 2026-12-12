import { notFound } from "next/navigation";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import TextCompareTool from "@/components/tools/text/TextCompareTool";
import { getToolByRoute } from "@/lib/tools";
import { generateToolMetadata } from "@/lib/seo";

export const metadata = generateToolMetadata({
	name: "Text Compare",
	description: "Private Text Compare: privately process text content entirely in your browser. Most SopKit tools process on-device in your browser; tools that use a network service disclose it on the page. Free, instant, and secure.",
	route: "/text-compare",
	category: "text",
});

export default async function ToolPage() {
	const tool = getToolByRoute("/text-compare");

	if (!tool) {
		return notFound();
	}

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<TextCompareTool />
		</ToolLayout>
	);
}
