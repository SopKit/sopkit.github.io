import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "SSH Key Generator",
	description: "Create an Ed25519, ECDSA or RSA key pair as OpenSSH files with public line and fingerprint. With the steps for GitHub, servers and chmod.",
	route: "/ssh-key-generator",
	category: "security",
});

export default function ToolPage() {
	const tool = getToolByRoute("/ssh-key-generator");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="ssh-key-generator" />
		</ToolLayout>
	);
}
