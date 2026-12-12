import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "HTML / CSS / JS Playground",
	description: "Write code and see it run in a locked-down sandbox. Free HTML / CSS / JS Playground on SopKit — Runs locally in your browser with most tools process on-device.",
	route: "/html-playground",
	category: "developer",
});

export default function ToolPage() {
	const tool = getToolByRoute("/html-playground");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="html-playground" />
		</ToolLayout>
	);
}
