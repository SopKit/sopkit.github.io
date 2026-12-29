import { notFound } from "next/navigation";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { generateToolMetadata } from "@/lib/seo";
import { getToolByRoute } from "@/lib/tools";

export const metadata = generateToolMetadata({
	name: "Secret Key Generator",
	description: "Create a random secret key of 1 to 1,024 bytes and copy it as hex, Base64 or Base64URL. For JWT, session, webhook and .env secrets.",
	route: "/secret-generator",
	category: "security",
});

export default function ToolPage() {
	const tool = getToolByRoute("/secret-generator");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<IntentToolDispatcher toolId="secret-generator" />
		</ToolLayout>
	);
}
