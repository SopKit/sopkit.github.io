import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "MozJPEG Optimizer",
	description: "Re-encode images as JPEG with MozJPEG compression controls. Free MozJPEG Optimizer on SopKit — Runs locally in your browser with most tools process on-device.",
	route: "/mozjpeg-optimizer",
	category: "image",
});

export default function ToolPage() {
	const tool = getToolByRoute("/mozjpeg-optimizer");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="mozjpeg-optimizer" />
		</ToolLayout>
	);
}
