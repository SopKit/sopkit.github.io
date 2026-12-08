import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "HTTP Client",
	description: "Build and optionally send GET, POST, PUT, PATCH, and DELETE HTTP requests directly from your browser (subject to CORS). Runs in your browser and sends reques...",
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
