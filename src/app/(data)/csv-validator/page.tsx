import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "CSV Validator",
	description: "Find ragged rows, duplicate headers and parse errors. Free CSV Validator on SopKit. Runs locally in your browser, with no signup and nothing to install.",
	route: "/csv-validator",
	category: "data",
});

export default function ToolPage() {
	const tool = getToolByRoute("/csv-validator");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="csv-validator" />
		</ToolLayout>
	);
}
