import { notFound } from "next/navigation";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { getToolByRoute } from "@/lib/tools";
import { IndianNumberFormatter } from "@/components/tools/calculators/NewHeroTools";
import { generateToolMetadata } from "@/lib/seo";

export const metadata = generateToolMetadata({
	name: "Indian Number Formatter",
	description: "Format any number with Indian digit grouping like 1,23,45,678 and see lakh and crore shorthand plus western format. Free, no signup.",
	route: "/indian-number-formatter",
	category: "utilities",
});

export default async function ToolPage() {
	const tool = getToolByRoute("/indian-number-formatter");

	if (!tool) {
		return notFound();
	}

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IndianNumberFormatter />
		</ToolLayout>
	);
}
