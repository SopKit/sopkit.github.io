import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "SSH Key Generator",
	description: "id_ed25519 / id_rsa key pairs ready for ~/.ssh and GitHub. Free SSH Key Generator on SopKit — Runs locally in your browser with most tools process on-device.",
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
