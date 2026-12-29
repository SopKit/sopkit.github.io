import { notFound } from "next/navigation";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import TextChunkSplitter from "@/components/tools/ai/TextChunkSplitter";
import { getToolByRoute } from "@/lib/tools";
import { generateToolMetadata } from "@/lib/seo";

export const metadata = generateToolMetadata({
	name: "Text Chunk Splitter for RAG",
	description:
		"Split long text into chunks for RAG or chat limits by exact tokens, words or characters, with overlap. Cuts at paragraphs and sentences. Save as TXT or JSONL.",
	route: "/text-chunk-splitter",
	category: "ai-tools",
});

export default async function ToolPage() {
	const tool = getToolByRoute("/text-chunk-splitter");

	if (!tool) {
		return notFound();
	}

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<TextChunkSplitter />
		</ToolLayout>
	);
}
