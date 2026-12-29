import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "HTTP Client",
	description: "Send GET, POST, PUT or DELETE requests from the browser and read status, headers and body. Works with APIs that allow CORS and explains blocked ones.",
	route: "/http-client",
	category: "developer",
});

export default function ToolPage() {
	const tool = getToolByRoute("/http-client");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="http-client" />
		</ToolLayout>
	);
}
