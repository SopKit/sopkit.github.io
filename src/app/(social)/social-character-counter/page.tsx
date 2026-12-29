import { notFound } from "next/navigation";
import SocialCharacterCounter from "@/components/tools/social/SocialCharacterCounter";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Social Media Character Counter",
	description: "Count one post for X, Instagram, Threads, TikTok, YouTube, LinkedIn and Bluesky, each by its own rules for links and emoji.",
	route: "/social-character-counter",
	category: "social",
});

export default function ToolPage() {
	const tool = getToolByRoute("/social-character-counter");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<SocialCharacterCounter />
		</ToolLayout>
	);
}
