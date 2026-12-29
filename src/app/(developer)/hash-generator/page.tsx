import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Hash Generator",
	description: "SHA-256, SHA-512, SHA-1, MD5 and SHA-3 hashes of a text or file at once, with optional HMAC key and a field to compare with an expected value.",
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
