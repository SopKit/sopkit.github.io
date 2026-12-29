import { notFound } from "next/navigation";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { getToolByRoute } from "@/lib/tools";
import LeaveLetterGenerator from "@/components/tools/generators/LeaveLetterGenerator";
import { generateToolMetadata } from "@/lib/seo";

export const metadata = generateToolMetadata({
	name: "Leave Application Generator",
	description: "Write a leave application for office, school or college from your dates and reason, before or after the absence. Edit it, then copy as email or print to PDF.",
	route: "/leave-application-generator",
	category: "generators",
});

export default async function ToolPage() {
	const tool = getToolByRoute("/leave-application-generator");

	if (!tool) {
		return notFound();
	}

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<LeaveLetterGenerator />
		</ToolLayout>
	);
}
