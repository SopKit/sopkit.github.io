import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "UPC-A Barcode Generator",
	description: "Draw a UPC-A barcode from 11 or 12 digits with the check digit worked out. SVG in true size from 29.8 to 74.6 mm wide, plus PNG, EAN-13 and GTIN-14 forms.",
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
