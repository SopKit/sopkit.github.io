import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "HTTP Headers Reference",
	description: "What every common request and response header does. Free HTTP Headers Reference on SopKit. Works in your browser, with no signup and nothing to install.",
	route: "/http-headers-reference",
	category: "developer",
});

export default function ToolPage() {
	const tool = getToolByRoute("/http-headers-reference");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="http-headers-reference" />
		</ToolLayout>
	);
}
