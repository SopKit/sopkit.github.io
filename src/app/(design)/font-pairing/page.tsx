import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Font Pairing",
	description: "Try heading and body font combinations. Free Font Pairing on SopKit. Runs locally in your browser, with no signup and nothing to install.",
	route: "/font-pairing",
	category: "design",
});

export default function ToolPage() {
	const tool = getToolByRoute("/font-pairing");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="font-pairing" />
		</ToolLayout>
	);
}
