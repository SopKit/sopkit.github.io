import { notFound } from "next/navigation";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { getToolByRoute } from "@/lib/tools";
import { PaperSizeConverter } from "@/components/tools/calculators/NewHeroTools";
import { generateToolMetadata } from "@/lib/seo";

export const metadata = generateToolMetadata({
	name: "Paper Size Converter",
	description: "Get exact A4, A3, A5, Letter and Legal paper dimensions in millimetres, inches and pixels at 300 DPI or any DPI. Free, no signup.",
	route: "/paper-size-converter",
	category: "utilities",
});

export default async function ToolPage() {
	const tool = getToolByRoute("/paper-size-converter");

	if (!tool) {
		return notFound();
	}

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<PaperSizeConverter />
		</ToolLayout>
	);
}
