import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Encrypt Text",
	description: "Encrypt a message with a password using AES-256-GCM and send the result by mail or chat. Runs in your browser, with an open, documented format.",
	route: "/encrypt-text",
	category: "security",
});

export default function ToolPage() {
	const tool = getToolByRoute("/encrypt-text");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="encrypt-text" />
		</ToolLayout>
	);
}
