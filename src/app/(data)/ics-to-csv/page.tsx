import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "iCalendar to CSV",
	description: "Export calendar event definitions, timezone labels and recurrence rules. Free iCalendar to CSV on SopKit — Runs locally in your browser with most tools process on-device.",
	route: "/ics-to-csv",
	category: "data",
});

export default function ToolPage() {
	const tool = getToolByRoute("/ics-to-csv");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="ics-to-csv" />
		</ToolLayout>
	);
}
