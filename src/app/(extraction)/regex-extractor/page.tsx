import { notFound } from "next/navigation";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import { getToolByRoute } from "@/lib/tools";
import { generateToolMetadata } from "@/lib/seo";

export const metadata = generateToolMetadata({
  name: "Regex Extractor",
  description: "Pull every match of a regular expression out of a text as a list. Choose a group, remove repeats and save TXT or CSV with a column for each group.",
  route: "/regex-extractor",
  category: "extraction",
});

export default function ToolPage() {
  const tool = getToolByRoute("/regex-extractor");
  if (!tool) return notFound();
  return <ToolLayout breadcrumbs={[]} tool={tool}><IntentToolDispatcher toolId={tool.id} /></ToolLayout>;
}
