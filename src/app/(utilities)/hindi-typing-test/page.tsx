import { notFound } from "next/navigation";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { getToolByRoute } from "@/lib/tools";
import { generateToolMetadata } from "@/lib/seo";
import HindiTypingTest from "@/components/tools/utilities/HindiTypingTest";

export const metadata = generateToolMetadata({
	name: "Hindi Typing Test",
	description: "Practise Hindi typing on timed passages with Inscript, Remington GAIL or your own keyboard, and see gross speed, net speed and accuracy.",
	route: "/hindi-typing-test",
	category: "utilities",
});

export default function ToolPage() {
	const tool = getToolByRoute("/hindi-typing-test");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<HindiTypingTest />
		</ToolLayout>
	);
}
