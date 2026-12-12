import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Merge vCard Files",
	description: "Combine contact files with optional deduplication by email or phone. Free Merge vCard Files on SopKit — Runs locally in your browser with most tools process on-device.",
	route: "/vcard-merge",
	category: "data",
});

export default function ToolPage() {
	const tool = getToolByRoute("/vcard-merge");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="vcard-merge" />
		</ToolLayout>
	);
}
