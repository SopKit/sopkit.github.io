import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Social Metadata Validator",
	description: "Check Open Graph and Twitter metadata in pasted HTML. Free Social Metadata Validator on SopKit — Runs locally in your browser with most tools process on-device.",
	route: "/social-meta-validator",
	category: "seo",
});

export default function ToolPage() {
	const tool = getToolByRoute("/social-meta-validator");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="social-meta-validator" />
		</ToolLayout>
	);
}
