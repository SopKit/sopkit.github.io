import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "JSON Canonicalizer",
	description: "Serialize JSON to deterministic RFC 8785 bytes using IEEE 754 numbers. Free JSON Canonicalizer on SopKit — Runs locally in your browser with most tools process on-device.",
	route: "/json-canonicalize",
	category: "data",
});

export default function ToolPage() {
	const tool = getToolByRoute("/json-canonicalize");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="json-canonicalize" />
		</ToolLayout>
	);
}
