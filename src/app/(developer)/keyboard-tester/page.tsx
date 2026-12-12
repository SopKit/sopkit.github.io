import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Keyboard Inspector",
	description: "See key, code and modifiers for any keypress, plus app shortcuts. Free Keyboard Inspector on SopKit — Runs locally in your browser with most tools process on-device.",
	route: "/keyboard-tester",
	category: "developer",
});

export default function ToolPage() {
	const tool = getToolByRoute("/keyboard-tester");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="keyboard-tester" />
		</ToolLayout>
	);
}
