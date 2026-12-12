import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "llms.txt Generator",
	description: "Build an llms.txt file with a site summary and page links. Free llms.txt Generator on SopKit — Runs locally in your browser with most tools process on-device.",
	route: "/llms-txt-generator",
	category: "seo",
});

export default function ToolPage() {
	const tool = getToolByRoute("/llms-txt-generator");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="llms-txt-generator" />
		</ToolLayout>
	);
}
