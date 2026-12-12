import { notFound } from "next/navigation";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { getToolByRoute } from "@/lib/tools";
import WordToNumberTool from "@/components/tools/text/WordToNumberTool";
import { generateToolMetadata } from "@/lib/seo";

export const metadata = generateToolMetadata({
	name: "Word to Number Converter",
	description: "Private Word to Number Converter: privately convert text content entirely in your browser. Most SopKit tools process on-device in your browser; tools that use a network service disclose it on the page. Free, instant, and secure.",
	route: "/word-to-number-converter",
	category: "text",
});

export default async function ToolPage() {
	const tool = getToolByRoute("/word-to-number-converter");

	if (!tool) {
		return notFound();
	}

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<WordToNumberTool />
		</ToolLayout>
	);
}
