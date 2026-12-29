import { notFound } from "next/navigation";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { getToolByRoute } from "@/lib/tools";
import FontGeneratorTool from "@/components/tools/generators/FontGeneratorTool";
import { generateToolMetadata } from "@/lib/seo";

export const metadata = generateToolMetadata({
	name: "Font Generator",
	description: "Privacy-friendly, browser-based font generation. Runs in your browser with no signup and no data selling. No AI training on your data. Free to use.",
	route: "/font-generator",
	category: "generators",
});

export default async function ToolPage() {
	const tool = getToolByRoute("/font-generator");

	if (!tool) {
		return notFound();
	}

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<FontGeneratorTool />
		</ToolLayout>
	);
}
