import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "File Hash / Checksum",
	description: "SHA-256, SHA-384, SHA-512 and SHA-1 of any file, verify downloads. Free File Hash / Checksum on SopKit — Runs locally in your browser with most tools process on-device.",
	route: "/file-hash",
	category: "security",
});

export default function ToolPage() {
	const tool = getToolByRoute("/file-hash");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="file-hash" />
		</ToolLayout>
	);
}
