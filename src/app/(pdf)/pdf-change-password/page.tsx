import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Change PDF Password",
	description: "Replace the password or permissions of a protected PDF. Free Change PDF Password on SopKit. Runs locally in your browser, with no signup and nothing to install.",
	route: "/pdf-change-password",
	category: "pdf",
});

export default function ToolPage() {
	const tool = getToolByRoute("/pdf-change-password");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="pdf-change-password" />
		</ToolLayout>
	);
}
