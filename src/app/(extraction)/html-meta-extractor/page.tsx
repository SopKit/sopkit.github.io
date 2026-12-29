import { notFound } from "next/navigation";
import ToolLayout from "@/components/tools/shared/ToolLayout";
import IntentToolDispatcher from "@/components/tools/shared/IntentToolDispatcher";
import { getToolByRoute } from "@/lib/tools";
import { generateToolMetadata } from "@/lib/seo";

export const metadata = generateToolMetadata({
  name: "HTML Metadata Extractor",
  description: "Paste HTML and list its title, meta tags, canonical, robots, Open Graph, JSON-LD types and h1 to h3 headings. Shows what is missing and saves a CSV.",
  route: "/html-meta-extractor",
  category: "extraction",
});

export default function ToolPage() {
  const tool = getToolByRoute("/html-meta-extractor");
  if (!tool) return notFound();
  return <ToolLayout breadcrumbs={[]} tool={tool}><IntentToolDispatcher toolId={tool.id} /></ToolLayout>;
}
