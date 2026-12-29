import { notFound } from "next/navigation";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { getToolByRoute } from "@/lib/tools";
import TextGeneratorTool from "@/components/tools/generators/TextGeneratorTool";
import { generateToolMetadata } from "@/lib/seo";

export const metadata = generateToolMetadata({
	name: "Excuse Generator",
	description: "Get three short excuses at a time from a list of 20 written reasons, for laughs or a quick reply. No AI is used and nothing is sent.",
	route: "/excuse-generator",
	category: "generators",
});

export default async function ToolPage() {
	const tool = getToolByRoute("/excuse-generator");

	if (!tool) {
		return notFound();
	}

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<TextGeneratorTool toolId="excuse-generator" />
		</ToolLayout>
	);
}
