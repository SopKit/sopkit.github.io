import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Profile Picture Maker",
	description: "Make a profile picture from a photo or initials. See it round at 96 and 40 px, then save 800 × 800 or 400 × 400, square or with clear corners.",
	route: "/profile-picture-maker",
	category: "social",
});

export default function ToolPage() {
	const tool = getToolByRoute("/profile-picture-maker");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="profile-picture-maker" />
		</ToolLayout>
	);
}
