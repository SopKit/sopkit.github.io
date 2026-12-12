import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Remove White Background",
	description: "Turn white pixels transparent, including inside letters. Free Remove White Background on SopKit — Runs locally in your browser with most tools process on-device.",
	route: "/remove-white-background",
	category: "image",
});

export default function ToolPage() {
	const tool = getToolByRoute("/remove-white-background");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="remove-white-background" />
		</ToolLayout>
	);
}
