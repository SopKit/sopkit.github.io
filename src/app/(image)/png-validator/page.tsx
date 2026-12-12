import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "PNG Structure Validator",
	description: "Check PNG signature, required chunks, ordering and CRCs. Free PNG Structure Validator on SopKit — Runs locally in your browser with most tools process on-device.",
	route: "/png-validator",
	category: "image",
});

export default function ToolPage() {
	const tool = getToolByRoute("/png-validator");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="png-validator" />
		</ToolLayout>
	);
}
