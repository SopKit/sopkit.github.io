import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Text ⇄ Unicode Code Points",
	description: "U+0041 notation for every character. Free Text ⇄ Unicode Code Points on SopKit. Runs locally in your browser, with no signup and nothing to install.",
	route: "/code-point-converter",
	category: "developer",
});

export default function ToolPage() {
	const tool = getToolByRoute("/code-point-converter");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="code-point-converter" />
		</ToolLayout>
	);
}
