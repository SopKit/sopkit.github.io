import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Unicode Character Inspector",
	description: "Inspect code points, UTF-8 bytes, UTF-16 code units and character types. Free Unicode Character Inspector on SopKit. Runs locally in your browser, no signup.",
	route: "/unicode-inspector",
	category: "developer",
});

export default function ToolPage() {
	const tool = getToolByRoute("/unicode-inspector");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="unicode-inspector" />
		</ToolLayout>
	);
}
