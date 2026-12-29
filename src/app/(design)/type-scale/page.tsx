import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Type Scale",
	description: "Modular typographic scale as CSS. Free Type Scale on SopKit. Runs locally in your browser, with no signup and nothing to install.",
	route: "/type-scale",
	category: "design",
});

export default function ToolPage() {
	const tool = getToolByRoute("/type-scale");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="type-scale" />
		</ToolLayout>
	);
}
