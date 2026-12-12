import { notFound } from "next/navigation";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { getToolByRoute } from "@/lib/tools";
import { SnowflakeDecoder } from "@/components/tools/calculators/NewHeroTools";
import { generateToolMetadata } from "@/lib/seo";

export const metadata = generateToolMetadata({
	name: "Snowflake ID Decoder",
	description: "Extract creation date and time, worker, process and sequence from Discord and Twitter snowflake IDs instantly. Free, runs in your browser.",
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
			<SnowflakeDecoder />
		</ToolLayout>
	);
}
