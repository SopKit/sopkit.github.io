import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Barcode Generator",
	description: "Generate Code 128, EAN-13, UPC-A, EAN-8, and Code 39 barcodes as downloadable SVG or PNG. Free Barcode Generator on SopKit. Runs in your browser.",
	route: "/barcode-generator",
	category: "utilities",
});

export default function ToolPage() {
	const tool = getToolByRoute("/barcode-generator");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="barcode-generator" />
		</ToolLayout>
	);
}
