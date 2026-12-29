import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Check a PDF Digital Signature",
	description: "Check if a signed PDF was changed after signing and what the signature covers. Shows the certificate, but does not check its issuer or revocation.",
	route: "/pdf-verify-signatures",
	category: "pdf",
});

export default function ToolPage() {
	const tool = getToolByRoute("/pdf-verify-signatures");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="pdf-verify-signatures" />
		</ToolLayout>
	);
}
