import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Mock Data Generator",
	description: "Synthetic users, orders and more, JSON, CSV, SQL or TypeScript. Free Mock Data Generator on SopKit — Runs locally in your browser with most tools process on-device.",
	route: "/mock-data-generator",
	category: "developer",
});

export default function ToolPage() {
	const tool = getToolByRoute("/mock-data-generator");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="mock-data-generator" />
		</ToolLayout>
	);
}
