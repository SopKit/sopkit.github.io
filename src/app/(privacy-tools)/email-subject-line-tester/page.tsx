import { notFound } from "next/navigation";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { getToolByRoute } from "@/lib/tools";
import { generateToolMetadata } from "@/lib/seo";
import PrivacyToolWrapper from "@/components/tools/privacy/PrivacyToolWrapper";

export const metadata = generateToolMetadata({
	name: "Email Subject Line Tester",
	description: "See how a subject line and preview text look in a phone and desktop inbox, and get notes on length, capitals, false Re: and merge fields. No invented score.",
	route: "/email-subject-line-tester",
	category: "privacy-tools",
});

export default async function ToolPage() {
	const tool = getToolByRoute("/email-subject-line-tester");

	if (!tool) {
		return notFound();
	}

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<PrivacyToolWrapper toolId="email-subject-line-tester" />
		</ToolLayout>
	);
}
