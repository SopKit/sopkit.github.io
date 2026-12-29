import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "CSV Delimiter Converter",
	description: "Switch between comma, semicolon, tab and pipe. Free CSV Delimiter Converter on SopKit. Runs locally in your browser, with no signup and nothing to install.",
	route: "/csv-delimiter-converter",
	category: "data",
});

export default function ToolPage() {
	const tool = getToolByRoute("/csv-delimiter-converter");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="csv-delimiter-converter" />
		</ToolLayout>
	);
}
