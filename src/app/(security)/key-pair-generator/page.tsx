import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Key Pair Generator",
	description: "Ed25519, RSA and ECDSA keys as OpenSSH, PEM and JWK. Free Key Pair Generator on SopKit. Runs locally in your browser, with no signup and nothing to install.",
	route: "/key-pair-generator",
	category: "security",
});

export default function ToolPage() {
	const tool = getToolByRoute("/key-pair-generator");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="key-pair-generator" />
		</ToolLayout>
	);
}
