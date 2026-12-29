import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "XML Validator",
	description: "Check that XML is well-formed. Free XML Validator on SopKit. Runs locally in your browser, with no signup and nothing to install.",
	route: "/xml-validator",
	category: "developer",
});

export default function ToolPage() {
	const tool = getToolByRoute("/xml-validator");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="xml-validator" />
		</ToolLayout>
	);
}
