import { notFound } from "next/navigation";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { getToolByRoute } from "@/lib/tools";
import { IndianNumberFormatter } from "@/components/tools/calculators/NewHeroTools";
import { generateToolMetadata } from "@/lib/seo";

export const metadata = generateToolMetadata({
	name: "Indian Number Formatter",
	description: "Write any number with Indian commas and see it in lakh, crore, million and billion. Reads 35 lakh or 2.4 million and keeps every digit of long numbers.",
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
