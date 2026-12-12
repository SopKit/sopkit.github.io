import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "2FA Code Generator (TOTP)",
	description: "Live authenticator codes from a secret or otpauth:// link, plus setup QR codes. Runs locally in your browser with most tools process on-device.",
	route: "/totp-generator",
	category: "security",
});

export default function ToolPage() {
	const tool = getToolByRoute("/totp-generator");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="totp-generator" />
		</ToolLayout>
	);
}
