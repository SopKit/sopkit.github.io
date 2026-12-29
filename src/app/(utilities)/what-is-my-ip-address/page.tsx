import { notFound } from "next/navigation";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { getToolByRoute } from "@/lib/tools";
import PublicIpTool from "@/components/tools/built-ins/PublicIpTool";
import { generateToolMetadata } from "@/lib/seo";

export const metadata = generateToolMetadata({
	name: "What Is My IP Address",
	description: "See the public IPv4 and IPv6 address of your connection, checked separately through ipify.org. Tells you honestly when there is no IPv6.",
	route: "/what-is-my-ip-address",
	category: "utilities",
});

export default async function ToolPage() {
	const tool = getToolByRoute("/what-is-my-ip-address");

	if (!tool) {
		return notFound();
	}

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<PublicIpTool />
		</ToolLayout>
	);
}
