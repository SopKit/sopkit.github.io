import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Compare CSV by Key",
	description: "Find added, removed and changed records by a shared key. Free Compare CSV by Key on SopKit. Runs locally in your browser, with no signup and nothing to install.",
	route: "/csv-compare-by-key",
	category: "data",
});

export default function ToolPage() {
	const tool = getToolByRoute("/csv-compare-by-key");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="csv-compare-by-key" />
		</ToolLayout>
	);
}
