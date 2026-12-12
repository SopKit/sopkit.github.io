import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Green Screen Remover",
	description: "Chroma-key green or blue backgrounds with spill suppression. Free Green Screen Remover on SopKit — Runs locally in your browser with most tools process on-device.",
	route: "/green-screen-remover",
	category: "image",
});

export default function ToolPage() {
	const tool = getToolByRoute("/green-screen-remover");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="green-screen-remover" />
		</ToolLayout>
	);
}
