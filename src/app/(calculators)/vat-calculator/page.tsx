import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "VAT / GST / Sales Tax",
	description: "Add or remove tax from a price. Free VAT / GST / Sales Tax on SopKit. Runs locally in your browser, with no signup and nothing to install.",
	route: "/vat-calculator",
	category: "calculators",
});

export default function ToolPage() {
	const tool = getToolByRoute("/vat-calculator");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="vat-calculator" />
		</ToolLayout>
	);
}
