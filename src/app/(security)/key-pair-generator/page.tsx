import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Key Pair Generator",
	description: "Generate an Ed25519, ECDSA or RSA key pair in your browser and download it as PEM or JWK with kid. Tested with OpenSSL and Node.",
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
