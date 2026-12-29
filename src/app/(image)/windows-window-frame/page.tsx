import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Windows Window Frame",
	description: "Screenshot in a Windows-style title bar. Free Windows Window Frame on SopKit. Runs locally in your browser, with no signup and nothing to install.",
	route: "/windows-window-frame",
	category: "image",
});

export default function ToolPage() {
	const tool = getToolByRoute("/windows-window-frame");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="windows-window-frame" />
		</ToolLayout>
	);
}
