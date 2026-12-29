import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "X (Twitter) Post Image Maker",
	description: "Make an X (Twitter) post image in 16:9, square or 3:4. All three are shown uncropped as a single picture. Checks the 5 MB upload limit.",
	route: "/x-post-image",
	category: "social",
});

export default function ToolPage() {
	const tool = getToolByRoute("/x-post-image");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="x-post-image" />
		</ToolLayout>
	);
}
