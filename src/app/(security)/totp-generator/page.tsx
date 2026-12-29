import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "2FA Code Generator (TOTP)",
	description: "Get the current 2FA code from a Base32 secret or otpauth link, see the next one and the countdown, and make a setup QR code to test your login.",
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
