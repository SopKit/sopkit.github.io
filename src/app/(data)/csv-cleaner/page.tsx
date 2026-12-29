import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "CSV Cleaner",
	description: "Trim, dedupe, rename, split and convert columns. Free CSV Cleaner on SopKit. Runs locally in your browser, with no signup and nothing to install.",
	route: "/csv-cleaner",
	category: "data",
});

export default function ToolPage() {
	const tool = getToolByRoute("/csv-cleaner");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="csv-cleaner" />
		</ToolLayout>
	);
}
