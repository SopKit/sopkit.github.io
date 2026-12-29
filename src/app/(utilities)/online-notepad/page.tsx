import { notFound } from "next/navigation";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { getToolByRoute } from "@/lib/tools";
import { generateToolMetadata } from "@/lib/seo";
import OnlineNotepad from "@/components/tools/utilities/OnlineNotepad";

export const metadata = generateToolMetadata({
	name: "Online Notepad",
	description: "Write notes that save automatically on this device, keep several notes in one list, and download them as text files. No account.",
	route: "/online-notepad",
	category: "utilities",
});

export default function ToolPage() {
	const tool = getToolByRoute("/online-notepad");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<OnlineNotepad />
		</ToolLayout>
	);
}
