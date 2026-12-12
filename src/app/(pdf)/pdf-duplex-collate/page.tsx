import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Collate Duplex PDF Scans",
	description: "Interleave a PDF containing front scans followed by back scans. Free Collate Duplex PDF Scans on SopKit — Runs locally in your browser with most tools process on-device.",
	route: "/pdf-duplex-collate",
	category: "pdf",
});

export default function ToolPage() {
	const tool = getToolByRoute("/pdf-duplex-collate");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="pdf-duplex-collate" />
		</ToolLayout>
	);
}
