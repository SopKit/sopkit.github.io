import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "RSA Key Generator",
	description: "Generate RSA keys with 2048, 3072 or 4096 bits as PEM files, in PKCS#8 or PKCS#1. With checks for OpenSSL and help on format errors.",
	route: "/rsa-key-generator",
	category: "security",
});

export default function ToolPage() {
	const tool = getToolByRoute("/rsa-key-generator");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="rsa-key-generator" />
		</ToolLayout>
	);
}
