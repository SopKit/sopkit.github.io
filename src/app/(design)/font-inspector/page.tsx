import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Font Preview",
	description: "Preview local font files and type specimens. Free Font Preview on SopKit. Runs locally in your browser, with no signup and nothing to install.",
	route: "/font-inspector",
	category: "design",
});

export default function ToolPage() {
	const tool = getToolByRoute("/font-inspector");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="font-inspector" />
		</ToolLayout>
	);
}
