import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Hash Generator",
	description: "SHA-1, SHA-256, SHA-384, SHA-512 and HMAC. Free Hash Generator on SopKit. Runs locally in your browser, with no signup and nothing to install.",
	route: "/hash-generator",
	category: "developer",
});

export default function ToolPage() {
	const tool = getToolByRoute("/hash-generator");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="hash-generator" />
		</ToolLayout>
	);
}
