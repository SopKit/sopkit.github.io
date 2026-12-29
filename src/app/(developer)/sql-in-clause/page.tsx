import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "SQL IN Clause Generator",
	description: "Turn a list of values into IN (…). Free SQL IN Clause Generator on SopKit. Runs locally in your browser, with no signup and nothing to install.",
	route: "/sql-in-clause",
	category: "developer",
});

export default function ToolPage() {
	const tool = getToolByRoute("/sql-in-clause");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="sql-in-clause" />
		</ToolLayout>
	);
}
