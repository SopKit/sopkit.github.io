import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Countdown",
	description: "Live countdown to (or time since) any date. Free Countdown on SopKit. Runs locally in your browser, with no signup and nothing to install.",
	route: "/countdown-timer",
	category: "utilities",
});

export default function ToolPage() {
	const tool = getToolByRoute("/countdown-timer");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="countdown-timer" />
		</ToolLayout>
	);
}
