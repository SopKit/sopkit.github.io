import { notFound } from "next/navigation";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { getToolByRoute } from "@/lib/tools";
import LogoGeneratorTool from "@/components/tools/image/LogoGeneratorTool";
import { generateToolMetadata } from "@/lib/seo";

export const metadata = generateToolMetadata({
	name: "Logo Generator",
	description: "Make a simple logo from your business name, 54 icons and your colours. Six ready designs to start from, saved as PNG up to 4,000 px or as SVG. No sign-up.",
	route: "/logo-generator",
	category: "image",
});

export default async function ToolPage() {
	const tool = getToolByRoute("/logo-generator");

	if (!tool) {
		return notFound();
	}

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<LogoGeneratorTool />
		</ToolLayout>
	);
}
