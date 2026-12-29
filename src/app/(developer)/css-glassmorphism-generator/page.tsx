import { notFound } from "next/navigation";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { getToolByRoute } from "@/lib/tools";
import CssGlassmorphismGenerator from "@/components/tools/developer/CssGlassmorphismGenerator";
import { generateToolMetadata } from "@/lib/seo";

export const metadata = generateToolMetadata({
	name: "CSS Glassmorphism Generator",
	description: "Set blur, tint and border of a frosted glass panel and copy CSS or Tailwind. Shows the text contrast over black and white pages and the lowest safe tint.",
	route: "/css-glassmorphism-generator",
	category: "developer",
});

export default async function ToolPage() {
	const tool = getToolByRoute("/css-glassmorphism-generator");

	if (!tool) {
		return notFound();
	}

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<CssGlassmorphismGenerator />
		</ToolLayout>
	);
}
