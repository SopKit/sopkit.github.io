import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "File Checksum",
	description: "Verify a download: paste the published checksum and get MATCH or NO MATCH. SHA-256, SHA-512, SHA-1, MD5 and SHA-3, for files of any size.",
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
