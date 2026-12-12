import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Remove Solid Image Background",
	description: "Remove connected background color starting at the edges. Free Remove Solid Image Background on SopKit — Runs locally in your browser with most tools process on-device.",
	route: "/image-color-background-remover",
	category: "image",
});

export default function ToolPage() {
	const tool = getToolByRoute("/image-color-background-remover");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="image-color-background-remover" />
		</ToolLayout>
	);
}
