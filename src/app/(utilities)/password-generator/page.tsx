import { notFound } from "next/navigation";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { getToolByRoute } from "@/lib/tools";
import PasswordGeneratorTool from "@/components/tools/utilities/PasswordGeneratorTool";
import { generateToolMetadata } from "@/lib/seo";

export const metadata = generateToolMetadata({
	name: "Password Generator",
	description: "Make a random password of 4 to 128 characters. Every type you choose is included, and you see the real strength in bits and the time to guess it.",
	route: "/password-generator",
	category: "utilities",
});

export default async function ToolPage() {
	const tool = getToolByRoute("/password-generator");

	if (!tool) {
		return notFound();
	}

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<PasswordGeneratorTool />
		</ToolLayout>
	);
}
