import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Percentage Change",
	description: "Increase or decrease between two values. Free Percentage Change on SopKit. Runs locally in your browser, with no signup and nothing to install.",
	route: "/percentage-change",
	category: "calculators",
});

export default function ToolPage() {
	const tool = getToolByRoute("/percentage-change");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="percentage-change" />
		</ToolLayout>
	);
}
