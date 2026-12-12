import { notFound } from "next/navigation";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { getToolByRoute } from "@/lib/tools";
import SeoToolsSuite from "@/components/tools/implementations/SeoToolsSuite";
import { generateToolMetadata } from "@/lib/seo";

export const metadata = generateToolMetadata({
	name: "Keyword Density Checker",
	description: "Private Keyword Density Checker: privately validate website data entirely in your browser. Most SopKit tools process on-device in your browser; tools that use a network service disclose it on the page. Free, instant, and secure.",
	route: "/keyword-density-checker",
	category: "seo",
});

export default async function ToolPage() {
	const tool = getToolByRoute("/keyword-density-checker");

	if (!tool) {
		return notFound();
	}

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<SeoToolsSuite toolId="keyword-density-checker" />
		</ToolLayout>
	);
}
