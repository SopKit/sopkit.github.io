import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "ZIP Extractor",
	description: "Open a ZIP in the browser, view the list and save all or single files. Handles passwords and garbled names; AES-encrypted ZIP, RAR and 7z do not open.",
	route: "/zip-studio",
	category: "files",
});

export default function ToolPage() {
	const tool = getToolByRoute("/zip-studio");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="zip-studio" />
		</ToolLayout>
	);
}
