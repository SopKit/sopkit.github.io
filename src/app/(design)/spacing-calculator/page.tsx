import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Spacing Calculator",
	description: "px ⇄ rem and spacing scales as CSS tokens. Free Spacing Calculator on SopKit. Runs locally in your browser, with no signup and nothing to install.",
	route: "/spacing-calculator",
	category: "design",
});

export default function ToolPage() {
	const tool = getToolByRoute("/spacing-calculator");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="spacing-calculator" />
		</ToolLayout>
	);
}
