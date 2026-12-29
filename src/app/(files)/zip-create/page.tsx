import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "ZIP Creator",
	description: "Zip files or a whole folder in the browser. Keeps folder structure, dates and non-English names. Up to 4 GB; there is no password option.",
	route: "/zip-create",
	category: "files",
});

export default function ToolPage() {
	const tool = getToolByRoute("/zip-create");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="zip-create" />
		</ToolLayout>
	);
}
