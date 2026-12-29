import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Encrypt File",
	description: "Encrypt any file up to 250 MB with a password in your browser. AES-256-GCM, password check, original name restored, no upload.",
	route: "/encrypt-file",
	category: "security",
});

export default function ToolPage() {
	const tool = getToolByRoute("/encrypt-file");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="encrypt-file" />
		</ToolLayout>
	);
}
