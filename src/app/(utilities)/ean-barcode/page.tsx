import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "EAN-13 Barcode",
	description: "Create EAN-13 and EAN-8 retail barcodes with automatic check digit as SVG or PNG. Free EAN-13 Barcode on SopKit. Runs locally in your browser, no signup.",
	route: "/ean-barcode",
	category: "utilities",
});

export default function ToolPage() {
	const tool = getToolByRoute("/ean-barcode");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="ean-barcode" />
		</ToolLayout>
	);
}
