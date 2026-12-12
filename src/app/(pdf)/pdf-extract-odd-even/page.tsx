import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Extract Odd or Even Pages",
	description: "Split out odd or even pages (e.g. for duplex scans). Free Extract Odd or Even Pages on SopKit — Runs locally in your browser with most tools process on-device.",
	route: "/pdf-extract-odd-even",
	category: "pdf",
});

export default function ToolPage() {
	const tool = getToolByRoute("/pdf-extract-odd-even");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="pdf-extract-odd-even" />
		</ToolLayout>
	);
}
