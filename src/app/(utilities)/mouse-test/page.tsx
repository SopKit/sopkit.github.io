import { notFound } from "next/navigation";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { getToolByRoute } from "@/lib/tools";
import { generateToolMetadata } from "@/lib/seo";
import MouseTest from "@/components/tools/device/MouseTest";

export const metadata = generateToolMetadata({
	name: "Mouse Test",
	description: "Check every mouse button, the scroll wheel and unwanted double clicks, with the time between clicks shown in milliseconds.",
	route: "/mouse-test",
	category: "utilities",
});

export default function ToolPage() {
	const tool = getToolByRoute("/mouse-test");
	if (!tool) return notFound();

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<MouseTest />
		</ToolLayout>
	);
}
