import { notFound } from "next/navigation";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { getToolByRoute } from "@/lib/tools";
import { generateToolMetadata } from "@/lib/seo";
import WebcamTest from "@/components/tools/device/WebcamTest";

export const metadata = generateToolMetadata({
	name: "Webcam Test",
	description: "Check that your camera works before a call: live preview, real resolution and frame rate, camera switcher and a clear reason when access fails.",
	route: "/webcam-test",
	category: "utilities",
});

export default function ToolPage() {
	const tool = getToolByRoute("/webcam-test");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<WebcamTest />
		</ToolLayout>
	);
}
