import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "TOML Formatter",
	description: "Normalize TOML spacing while retaining comments and values. Free TOML Formatter on SopKit. Runs locally in your browser, with no signup and nothing to install.",
	route: "/toml-formatter",
	category: "developer",
});

export default function ToolPage() {
	const tool = getToolByRoute("/toml-formatter");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="toml-formatter" />
		</ToolLayout>
	);
}
