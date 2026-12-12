import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Phone Number Parser",
	description: "Validate and format phone numbers with offline numbering data. Free Phone Number Parser on SopKit — Runs locally in your browser with most tools process on-device.",
	route: "/phone-number-parser",
	category: "developer",
});

export default function ToolPage() {
	const tool = getToolByRoute("/phone-number-parser");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="phone-number-parser" />
		</ToolLayout>
	);
}
