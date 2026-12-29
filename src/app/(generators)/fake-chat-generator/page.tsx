import ToolLayout from "@/components/tools/shared/ToolLayout";
import FakeChatGeneratorTool from "@/components/tools/generators/FakeChatGeneratorTool";
import { generateToolMetadata } from "@/lib/seo";

export const metadata = generateToolMetadata({
	name: "Fake Chat Generator",
	description: "Draw a made-up chat for a story, a lesson or a design draft and save it as a PNG. Every picture carries a line that says the chat is not real.",
	route: "/fake-chat-generator",
	category: "generators",
});

export default async function ToolPage() {
	const tool = { id: "fake-chat-generator", name: "Fake Chat Generator", description: "Draw a made-up chat for a story, a lesson or a design draft. Every picture says that the chat is not real.", route: "/fake-chat-generator", category: "generators" };
	return (
		<>
			<ToolLayout breadcrumbs={[]} tool={tool}><FakeChatGeneratorTool /></ToolLayout>
		</>
	);
}
