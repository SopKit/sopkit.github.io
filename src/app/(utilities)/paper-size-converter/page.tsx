import { notFound } from "next/navigation";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { getToolByRoute } from "@/lib/tools";
import { PaperSizeConverter } from "@/components/tools/units/PaperSizeConverter";
import { generateToolMetadata } from "@/lib/seo";

export const metadata = generateToolMetadata({
	name: "Paper Size Converter",
	description: "Get A4, A3, Letter, Legal and 23 more paper sizes in mm, inches and pixels at any DPI, plus the copier percentage from one size to another. No bleed.",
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
