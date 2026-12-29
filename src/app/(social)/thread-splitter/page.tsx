import { notFound } from "next/navigation";
import ThreadSplitter from "@/components/tools/social/ThreadSplitter";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Thread Splitter",
	description: "Split a long text into numbered posts for X, Bluesky, Threads or Mastodon. Cuts at sentence ends and counts links and emoji correctly.",
	route: "/thread-splitter",
	category: "social",
});

export default function ToolPage() {
	const tool = getToolByRoute("/thread-splitter");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<ThreadSplitter />
		</ToolLayout>
	);
}
