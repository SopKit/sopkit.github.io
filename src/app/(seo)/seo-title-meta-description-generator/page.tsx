import { notFound } from "next/navigation";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { getToolByRoute } from "@/lib/tools";
import SeoTitleGenerator from "@/components/tools/seo/SeoTitleGenerator";
import { generateToolMetadata } from "@/lib/seo";

export const metadata = generateToolMetadata({
	name: "SEO Title & Meta Description Generator",
	description: "Private SEO Title & Meta Description: privately generate website data entirely in your browser. Most SopKit tools process on-device in your browser; tools that use a network service disclose it on the page. Free, instant, and secure.",
	route: "/seo-title-meta-description-generator",
	category: "seo",
});

export default function ToolPage() {
	const tool = getToolByRoute("/seo-title-meta-description-generator");

	if (!tool) {
		return notFound();
	}

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<SeoTitleGenerator />
		</ToolLayout>
	);
}
