import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Bold Text Generator",
	description: "𝐁𝐨𝐥𝐝 Unicode text for posts and bios. Free Bold Text Generator on SopKit. Runs locally in your browser, with no signup and nothing to install.",
	route: "/bold-text-generator",
	category: "text",
});

export default function ToolPage() {
	const tool = getToolByRoute("/bold-text-generator");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="bold-text-generator" />
		</ToolLayout>
	);
}
