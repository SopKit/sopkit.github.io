import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Hex Viewer",
	description: "Raw bytes of any file in hex and ASCII, with search and an inspector. Free Hex Viewer on SopKit — Runs locally in your browser with most tools process on-device.",
	route: "/hex-viewer",
	category: "files",
});

export default function ToolPage() {
	const tool = getToolByRoute("/hex-viewer");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="hex-viewer" />
		</ToolLayout>
	);
}
