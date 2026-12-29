import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "robots.txt Tester",
	description: "Test a URL against robots.txt with RFC 9309 rules: longest match wins, * and $ work, the right crawler group is chosen. See which line blocks or allows it.",
	route: "/robots-txt-tester",
	category: "seo",
});

export default function ToolPage() {
	const tool = getToolByRoute("/robots-txt-tester");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="robots-txt-tester" />
		</ToolLayout>
	);
}
