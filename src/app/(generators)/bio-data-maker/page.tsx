import { notFound } from "next/navigation";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import { getToolByRoute } from "@/lib/tools";
import { generateToolMetadata } from "@/lib/seo";

export const metadata = generateToolMetadata({
	name: "Biodata Maker",
	description: "Fill in a marriage or job biodata, add a photo and print one A4 page or save a PDF. Empty fields vanish, and drafts are saved to a file on your device.",
	route: "/bio-data-maker",
	category: "generators",
});

export default function ToolPage() {
	const tool = getToolByRoute("/bio-data-maker");

	if (!tool) {
		return notFound();
	}

	return (
		<>
			<ToolLayout breadcrumbs={[]} tool={tool} showHireMe={true}>
				<IntentToolDispatcher toolId={tool.id} />
			</ToolLayout>
		</>
	);
}
