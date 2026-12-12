import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Append CSV by Header",
	description: "Append two tables with columns aligned by their header names. Free Append CSV by Header on SopKit — Runs locally in your browser with most tools process on-device.",
	route: "/csv-append-by-header",
	category: "data",
});

export default function ToolPage() {
	const tool = getToolByRoute("/csv-append-by-header");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="csv-append-by-header" />
		</ToolLayout>
	);
}
