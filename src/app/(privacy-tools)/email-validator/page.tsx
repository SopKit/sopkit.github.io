import { notFound } from "next/navigation";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { getToolByRoute } from "@/lib/tools";
import { generateToolMetadata } from "@/lib/seo";
import PrivacyToolWrapper from "@/components/tools/privacy/PrivacyToolWrapper";

export const metadata = generateToolMetadata({
	name: "Email Validator",
	description: "Check up to 50 email addresses for spelling and for a mail server that takes mail. Shows typos such as gmial.com. Cannot see whether a mailbox exists.",
	route: "/email-validator",
	category: "privacy-tools",
});

export default async function ToolPage() {
	const tool = getToolByRoute("/email-validator");

	if (!tool) {
		return notFound();
	}

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<PrivacyToolWrapper toolId="email-validator" />
		</ToolLayout>
	);
}
