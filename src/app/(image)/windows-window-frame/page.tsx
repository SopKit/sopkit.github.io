import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Windows 11 Window Frame for Screenshots",
	description: "Add a Windows 11 or Windows 10 title bar to a screenshot, with your own window title, light or dark, and a plain, gradient or clear background.",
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
