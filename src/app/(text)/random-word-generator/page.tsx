import { notFound } from "next/navigation";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import RandomWordGeneratorTool from "@/components/tools/text/RandomWordGeneratorTool";
import { getToolByRoute } from "@/lib/tools";
import { generateToolMetadata } from "@/lib/seo";

export const metadata = generateToolMetadata({
	name: "Random Word Generator",
	description: "Private Random Word: privately generate text content entirely in your browser. Most SopKit tools process on-device in your browser; tools that use a network service disclose it on the page. Free, instant, and secure.",
	route: "/random-word-generator",
	category: "text",
});

export default async function ToolPage() {
	const tool = getToolByRoute("/random-word-generator");

	if (!tool) {
		return notFound();
	}

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<RandomWordGeneratorTool />
		</ToolLayout>
	);
}
