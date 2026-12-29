import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Countdown Timer",
	description: "Minutes-and-seconds timer with an alarm. Free Countdown Timer on SopKit. Runs locally in your browser, with no signup and nothing to install.",
	route: "/timer",
	category: "utilities",
});

export default function ToolPage() {
	const tool = getToolByRoute("/timer");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="timer" />
		</ToolLayout>
	);
}
