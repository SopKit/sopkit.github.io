import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "GitHub URL Parser",
	description: "Owner, repo, branch and path, plus raw, clone and ZIP links. Free GitHub URL Parser on SopKit — Runs locally in your browser with most tools process on-device.",
	route: "/github-url-parser",
	category: "developer",
});

export default function ToolPage() {
	const tool = getToolByRoute("/github-url-parser");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="github-url-parser" />
		</ToolLayout>
	);
}
