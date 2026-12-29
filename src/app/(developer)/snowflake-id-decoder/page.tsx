import { notFound } from "next/navigation";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { getToolByRoute } from "@/lib/tools";
import SnowflakeDecoderTool from "@/components/tools/developer/SnowflakeDecoderTool";
import { generateToolMetadata } from "@/lib/seo";

export const metadata = generateToolMetadata({
	name: "Snowflake ID to Date Converter",
	description: "Turn a Discord or X (Twitter) ID or link into its exact creation date in UTC and local time. Also makes the ID for a date, for API requests.",
	route: "/snowflake-id-decoder",
	category: "developer",
});

export default async function ToolPage() {
	const tool = getToolByRoute("/snowflake-id-decoder");

	if (!tool) {
		return notFound();
	}

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<SnowflakeDecoderTool />
		</ToolLayout>
	);
}
