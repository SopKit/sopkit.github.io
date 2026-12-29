import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "URL Cleaner",
	description: "Strip utm_, fbclid, gclid and other tracking from links. Free URL Cleaner on SopKit. Runs locally in your browser, with no signup and nothing to install.",
	route: "/url-cleaner",
	category: "developer",
});

export default function ToolPage() {
	const tool = getToolByRoute("/url-cleaner");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="url-cleaner" />
		</ToolLayout>
	);
}
