import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Random Picker",
	description: "Pick winners or shuffle a list fairly. Free Random Picker on SopKit. Runs locally in your browser, with no signup and nothing to install.",
	route: "/random-picker",
	category: "utilities",
});

export default function ToolPage() {
	const tool = getToolByRoute("/random-picker");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="random-picker" />
		</ToolLayout>
	);
}
