import { notFound } from "next/navigation";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import { getToolByRoute } from "@/lib/tools";
import BrowserDetectTool from "@/components/tools/built-ins/BrowserDetectTool";
import { generateToolMetadata } from "@/lib/seo";

export const metadata = generateToolMetadata({
	name: "What Is My Browser",
	description: "See your browser name, full version, engine and operating system, ready to copy for support. Also says what browsers hide, such as the macOS version.",
	route: "/what-is-my-browser",
	category: "utilities",
});

export default async function ToolPage() {
	const tool = getToolByRoute("/what-is-my-browser");

	if (!tool) {
		return notFound();
	}

	return (
		<ToolLayout breadcrumbs={[]} tool={tool}>
			<BrowserDetectTool />
		</ToolLayout>
	);
}
