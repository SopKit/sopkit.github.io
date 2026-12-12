import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Verify PDF Digital Signatures",
	description: "Inspect embedded PDF PKCS#7 signatures, ByteRange byte integrity, and revision coverage locally. Runs locally in your browser with most tools process on-device.",
	route: "/pdf-verify-signatures",
	category: "pdf",
});

export default function ToolPage() {
	const tool = getToolByRoute("/pdf-verify-signatures");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="pdf-verify-signatures" />
		</ToolLayout>
	);
}
