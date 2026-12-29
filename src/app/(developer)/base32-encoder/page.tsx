import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Base32 Encode / Decode",
	description: "RFC 4648 Base32 (used by TOTP secrets). Free Base32 Encode / Decode on SopKit. Runs locally in your browser, with no signup and nothing to install.",
	route: "/base32-encoder",
	category: "developer",
});

export default function ToolPage() {
	const tool = getToolByRoute("/base32-encoder");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="base32-encoder" />
		</ToolLayout>
	);
}
