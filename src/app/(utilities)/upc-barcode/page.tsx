import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "UPC-A Barcode",
	description: "Create UPC-A US/Canada retail barcodes locally as crisp SVG or PNG files. Free UPC-A Barcode on SopKit — Runs locally in your browser with most tools process on-device.",
	route: "/upc-barcode",
	category: "utilities",
});

export default function ToolPage() {
	const tool = getToolByRoute("/upc-barcode");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="upc-barcode" />
		</ToolLayout>
	);
}
