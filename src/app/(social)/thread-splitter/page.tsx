import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Thread Splitter",
	description: "Split long text into numbered posts for X, Threads, Bluesky or Mastodon. Free Thread Splitter on SopKit — Runs locally in your browser with most tools process on-device.",
	route: "/thread-splitter",
	category: "social",
});

export default function ToolPage() {
	const tool = getToolByRoute("/thread-splitter");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="thread-splitter" />
		</ToolLayout>
	);
}
