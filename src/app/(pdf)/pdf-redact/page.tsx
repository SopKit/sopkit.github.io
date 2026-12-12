import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Redact PDF (secure)",
	description: "Black out text so it’s truly removed, search or draw, then flatten. Free Redact PDF (secure) on SopKit — Runs locally in your browser with most tools process on-device.",
	route: "/pdf-redact",
	category: "pdf",
});

export default function ToolPage() {
	const tool = getToolByRoute("/pdf-redact");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="pdf-redact" />
		</ToolLayout>
	);
}
