import { notFound } from "next/navigation";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { getToolByRoute } from "@/lib/tools";
import TextGeneratorTool from "@/components/tools/generators/TextGeneratorTool";
import { generateToolMetadata } from "@/lib/seo";

export const metadata = generateToolMetadata({
	name: "Poetry Generator",
	description: "Fill one of three rhyming verse patterns with nature, feeling and time words to get a short poem to edit. No AI is used and nothing is sent.",
	route: "/poetry-generator",
	category: "generators",
});

export default async function ToolPage() {
	const tool = getToolByRoute("/poetry-generator");

	if (!tool) {
		return notFound();
	}

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<TextGeneratorTool toolId="poetry-generator" />
		</ToolLayout>
	);
}
