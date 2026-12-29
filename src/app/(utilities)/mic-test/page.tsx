import { notFound } from "next/navigation";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { getToolByRoute } from "@/lib/tools";
import { generateToolMetadata } from "@/lib/seo";
import MicTest from "@/components/tools/device/MicTest";

export const metadata = generateToolMetadata({
	name: "Mic Test",
	description: "Check that your microphone works: see a live level meter and waveform, pick the input device, then record a short clip and play it back.",
	route: "/mic-test",
	category: "utilities",
});

export default function ToolPage() {
	const tool = getToolByRoute("/mic-test");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<MicTest />
		</ToolLayout>
	);
}
