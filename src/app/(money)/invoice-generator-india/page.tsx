import { notFound } from "next/navigation";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";
import SimpleInvoiceGenerator from "@/components/tools/generators/InvoiceGenerator";

export const metadata = generateToolMetadata({
	name: "Invoice Generator India with GST",
	description: "Make a GST tax invoice or bill of supply with CGST, SGST or IGST worked out from the states, a rule 46 checklist, amount in words and a PDF to download.",
	route: "/invoice-generator-india",
	category: "calculators",
});

export default function ToolPage() {
	const tool = getToolByRoute("/invoice-generator-india");

	if (!tool) {
		return notFound();
	}

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<SimpleInvoiceGenerator />
		</ToolLayout>
	);
}
