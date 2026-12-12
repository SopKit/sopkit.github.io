import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Cron Next Run Calculator",
	description: "Calculate upcoming cron runs in a chosen time zone. Free Cron Next Run Calculator on SopKit — Runs locally in your browser with most tools process on-device.",
	route: "/cron-next-run-calculator",
	category: "developer",
});

export default function ToolPage() {
	const tool = getToolByRoute("/cron-next-run-calculator");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="cron-next-run-calculator" />
		</ToolLayout>
	);
}
