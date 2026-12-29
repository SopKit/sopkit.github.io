import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "px ⇄ rem / em Converter",
	description: "Pixels to rem and em (and back) for any root size. Free px ⇄ rem / em Converter on SopKit. Runs locally in your browser, with no signup and nothing to install.",
	route: "/px-to-rem",
	category: "design",
});

export default function ToolPage() {
	const tool = getToolByRoute("/px-to-rem");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="px-to-rem" />
		</ToolLayout>
	);
}
