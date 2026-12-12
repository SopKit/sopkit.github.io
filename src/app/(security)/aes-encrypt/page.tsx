import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "AES-256-GCM Text Encryption",
	description: "Encrypt and decrypt sensitive text locally with AES-256-GCM and PBKDF2 key derivation. Runs locally in your browser with most tools process on-device.",
	route: "/aes-encrypt",
	category: "security",
});

export default function ToolPage() {
	const tool = getToolByRoute("/aes-encrypt");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="aes-encrypt" />
		</ToolLayout>
	);
}
