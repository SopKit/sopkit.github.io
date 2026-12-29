import { notFound } from "next/navigation";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { getToolByRoute } from "@/lib/tools";
import { generateToolMetadata } from "@/lib/seo";
import Teleprompter from "@/components/tools/utilities/Teleprompter";

export const metadata = generateToolMetadata({
	name: "Teleprompter",
	description: "Paste a script and read it as it scrolls, with speed in words per minute, mirror mode, font size and keyboard control.",
	route: "/teleprompter",
	category: "utilities",
});

export default function ToolPage() {
	const tool = getToolByRoute("/teleprompter");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<Teleprompter />
		</ToolLayout>
	);
}
