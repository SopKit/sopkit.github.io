import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "ASCII Table",
	description: "All 128 ASCII characters with decimal, hex, octal and binary. Free ASCII Table on SopKit. Runs locally in your browser, with no signup and nothing to install.",
	route: "/ascii-table",
	category: "developer",
});

export default function ToolPage() {
	const tool = getToolByRoute("/ascii-table");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="ascii-table" />
		</ToolLayout>
	);
}
