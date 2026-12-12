import { notFound } from "next/navigation";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { getToolByRoute } from "@/lib/tools";
import { QuotationGenerator } from "@/components/tools/calculators/NewHeroTools";
import { generateToolMetadata } from "@/lib/seo";

export const metadata = generateToolMetadata({
	name: "Quotation Generator",
	description: "Create an itemised quotation with quantity, rate, GST breakup and total, ready to copy into WhatsApp or email. Free, no signup.",
	route: "/quotation-generator",
	category: "business",
});

export default async function ToolPage() {
	const tool = getToolByRoute("/quotation-generator");

	if (!tool) {
		return notFound();
	}

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<QuotationGenerator />
		</ToolLayout>
	);
}
