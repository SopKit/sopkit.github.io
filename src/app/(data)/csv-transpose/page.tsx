import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "CSV Transpose",
	description: "Swap rows and columns in a CSV table. Free CSV Transpose on SopKit. Runs locally in your browser, with no signup and nothing to install.",
	route: "/csv-transpose",
	category: "data",
});

export default function ToolPage() {
	const tool = getToolByRoute("/csv-transpose");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="csv-transpose" />
		</ToolLayout>
	);
}
