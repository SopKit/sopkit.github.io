import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "N-up PDF (Pages per Sheet)",
	description: "Put 2, 4, 6, 9 or 16 pages on each sheet to save paper. Free N-up PDF (Pages per Sheet) on SopKit — Runs locally in your browser with most tools process on-device.",
	route: "/pdf-n-up",
	category: "pdf",
});

export default function ToolPage() {
	const tool = getToolByRoute("/pdf-n-up");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="pdf-n-up" />
		</ToolLayout>
	);
}
