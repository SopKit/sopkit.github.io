import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Blur & Redact",
	description: "Hide faces, names and numbers before sharing. Free Blur & Redact on SopKit. Runs locally in your browser, with no signup and nothing to install.",
	route: "/image-redact",
	category: "image",
});

export default function ToolPage() {
	const tool = getToolByRoute("/image-redact");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="image-redact" />
		</ToolLayout>
	);
}
