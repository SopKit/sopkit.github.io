import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "CSV to iCalendar",
	description: "Create ICS events from CSV dates, times and recurrence rules. Free CSV to iCalendar on SopKit — Runs locally in your browser with most tools process on-device.",
	route: "/csv-to-ics",
	category: "data",
});

export default function ToolPage() {
	const tool = getToolByRoute("/csv-to-ics");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="csv-to-ics" />
		</ToolLayout>
	);
}
