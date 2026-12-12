import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Heading Hierarchy Checker",
	description: "Inspect heading levels and skipped levels in pasted HTML. Free Heading Hierarchy Checker on SopKit — Runs locally in your browser with most tools process on-device.",
	route: "/heading-hierarchy",
	category: "seo",
});

export default function ToolPage() {
	const tool = getToolByRoute("/heading-hierarchy");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="heading-hierarchy" />
		</ToolLayout>
	);
}
