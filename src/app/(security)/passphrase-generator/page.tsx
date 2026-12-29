import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Passphrase Generator",
	description: "Memorable multi-word passphrases. Free Passphrase Generator on SopKit. Runs locally in your browser, with no signup and nothing to install.",
	route: "/passphrase-generator",
	category: "security",
});

export default function ToolPage() {
	const tool = getToolByRoute("/passphrase-generator");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="passphrase-generator" />
		</ToolLayout>
	);
}
