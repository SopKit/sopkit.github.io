import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "IBAN Validator",
	description: "Check the IBAN checksum and country-specific format. Free IBAN Validator on SopKit. Runs locally in your browser, with no signup and nothing to install.",
	route: "/iban-validator",
	category: "developer",
});

export default function ToolPage() {
	const tool = getToolByRoute("/iban-validator");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="iban-validator" />
		</ToolLayout>
	);
}
