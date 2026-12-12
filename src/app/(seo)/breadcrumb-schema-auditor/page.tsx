import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Breadcrumb Schema Auditor",
	description: "Check BreadcrumbList positions, names and URLs. Free Breadcrumb Schema Auditor on SopKit — Runs locally in your browser with most tools process on-device.",
	route: "/breadcrumb-schema-auditor",
	category: "seo",
});

export default function ToolPage() {
	const tool = getToolByRoute("/breadcrumb-schema-auditor");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="breadcrumb-schema-auditor" />
		</ToolLayout>
	);
}
