import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Profile Picture Maker",
	description: "Square or round avatars from any photo. Free Profile Picture Maker on SopKit. Runs locally in your browser, with no signup and nothing to install.",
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
