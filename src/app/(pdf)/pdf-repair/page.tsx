import { notFound } from "next/navigation";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { getToolByRoute } from "@/lib/tools";
import PDFRepair from "@/components/tools/pdf/PDFRepair";
import { generateToolMetadata } from "@/lib/seo";

export const metadata = generateToolMetadata({
	name: "PDF Repair",
	description: "Repair a PDF that will not open: rebuilds the broken table, saves the pages left in a cut-off download and names any page that is lost or damaged.",
	route: "/pdf-repair",
	category: "pdf",
});

export default async function ToolPage() {
	const tool = getToolByRoute("/pdf-repair");

	if (!tool) {
		return notFound();
	}

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<PDFRepair />
		</ToolLayout>
	);
}
