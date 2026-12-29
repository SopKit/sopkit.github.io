import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Timestamp Converter",
	description: "Unix time, ISO 8601 and time zones. Free Timestamp Converter on SopKit. Runs locally in your browser, with no signup and nothing to install.",
	route: "/timestamp-converter",
	category: "developer",
});

export default function ToolPage() {
	const tool = getToolByRoute("/timestamp-converter");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="timestamp-converter" />
		</ToolLayout>
	);
}
