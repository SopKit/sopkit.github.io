import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "RSA Key Generator",
	description: "2048–4096-bit RSA keys in PEM (SPKI / PKCS#8). Free RSA Key Generator on SopKit. Runs locally in your browser, with no signup and nothing to install.",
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
