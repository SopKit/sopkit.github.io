import { notFound } from "next/navigation";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { getToolByRoute } from "@/lib/tools";
import { generateToolMetadata } from "@/lib/seo";
import SpeakerTest from "@/components/tools/device/SpeakerTest";

export const metadata = generateToolMetadata({
	name: "Speaker Test",
	description: "Play test tones through the left, right or both channels to check stereo wiring, swapped headphones and the frequency range you can hear.",
	route: "/speaker-test",
	category: "utilities",
});

export default function ToolPage() {
	const tool = getToolByRoute("/speaker-test");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<SpeakerTest />
		</ToolLayout>
	);
}
