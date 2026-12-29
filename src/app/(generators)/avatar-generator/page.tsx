import { notFound } from "next/navigation";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { getToolByRoute } from "@/lib/tools";
import AvatarGenerator from "@/components/tools/generators/AvatarGenerator";
import { generateToolMetadata } from "@/lib/seo";

export const metadata = generateToolMetadata({
	name: "Identicon and Initials Avatar Generator",
	description: "Turn names, emails or IDs into identicon patterns or initials. The same text always gives the same avatar. SVG and PNG, up to 200 at once in a ZIP.",
	route: "/avatar-generator",
	category: "generators",
});

export default async function ToolPage() {
	const tool = getToolByRoute("/avatar-generator");

	if (!tool) {
		return notFound();
	}

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<AvatarGenerator />
		</ToolLayout>
	);
}
