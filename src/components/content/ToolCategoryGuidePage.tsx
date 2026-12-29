import Link from "@/components/shared/AppLink";
import { getToolById, type Category, type Tool } from "@/lib/tools";
import { pageHref } from "@/seo/canonical";

interface ToolCategoryGuidePageProps {
	category: Category;
	relatedCategories: Category[];
}

// Tools named under the category description. Names come from the registry,
// so a renamed tool shows its new name and a retired id drops out.
const STARTING_POINTS: Record<string, string[]> = {
	generators: ["bio-generator", "leave-application-generator", "color-palette-generator"],
	image: ["image-compressor", "image-resizer", "heic-converter"],
	pdf: ["pdf-merger", "pdf-compressor", "pdf-to-jpg-converter"],
	seo: ["meta-tag-generator", "meta-tag-checker", "robots-txt-tester"],
	calculators: ["emi-calculator", "percentage-calculator", "cgpa-calculator"],
	developer: ["json-formatter", "base64-tool", "regex-tester"],
	text: ["word-counter", "remove-duplicate-lines", "case-converter"],
};

function StartingPoints({ categoryKey }: { categoryKey: string }) {
	const tools = (STARTING_POINTS[categoryKey] ?? []).flatMap((id) => getToolById(id) ?? []);
	if (!tools.length) return null;
	return (
		<>
			{" "}Often used:{" "}
			{tools.map((tool, index) => (
				<span key={tool.id}>
					{index > 0 && (index === tools.length - 1 ? " and " : ", ")}
					<Link href={pageHref(tool.route)} className="text-primary hover:underline font-semibold">{tool.name}</Link>
				</span>
			))}
			.
		</>
	);
}

export default function ToolCategoryGuidePage({ category, relatedCategories }: ToolCategoryGuidePageProps) {
	return (
		<div className="min-h-screen bg-background text-foreground flex flex-col">
			<div className="flex-1">
				<section className="border-b border-border/40 bg-gradient-to-b from-primary/5 to-transparent">
					<div className="container mx-auto max-w-6xl px-4 py-14 md:py-20">
						<p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary mb-4">
							Tool Guides
						</p>
						<h1 className="text-3xl md:text-5xl font-bold tracking-tight max-w-4xl">
							{category.name}: Guide and Full List
						</h1>
						<p className="mt-6 text-base md:text-lg text-muted-foreground max-w-3xl leading-relaxed">
							{category.description?.replace(/\.?$/, ".")}
							<StartingPoints categoryKey={category.slug.replace(/-tools$/, "")} />
						</p>
						<div className="mt-8 flex flex-wrap gap-3">
							{relatedCategories.slice(0, 4).map((related) => (
								<Link
									key={related.slug}
									href={`/tool-guides/${related.slug}`}
									className="rounded-full border border-border/70 px-4 py-2 text-sm font-medium hover:border-primary/50 hover:text-primary transition-colors"
								>
									{related.name}
								</Link>
							))}
						</div>
					</div>
				</section>

				<section className="container mx-auto max-w-6xl px-4 py-12 md:py-16">
					<h2 className="text-3xl font-bold tracking-tight">All {category.name.toLowerCase().replace(/pdf/g, "PDF").replace(/seo/g, "SEO").replace(/^ai /, "AI ")}</h2>
					<p className="mt-4 text-muted-foreground leading-relaxed max-w-3xl">
						Every tool in this category, with one line on what it does.
					</p>
					<div className="mt-10 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
						{category.tools.map((tool: Tool) => (
							<Link
								key={tool.id}
								href={pageHref(tool.route)}
								className="group rounded-2xl border border-border/70 bg-background p-5 transition-all hover:border-primary/40 hover:shadow-lg"
							>
								<div className="flex items-center justify-between gap-3">
									<p className="text-lg font-semibold group-hover:text-primary">
										{tool.name}
									</p>
									<span className="text-sm text-muted-foreground">{tool.category}</span>
								</div>
								<p className="mt-3 text-sm text-muted-foreground line-clamp-3">
									{tool.description}
								</p>
							</Link>
						))}
					</div>
				</section>

				<section className="container mx-auto max-w-6xl px-4 py-12 md:py-16">
					<div className="rounded-2xl border border-border/60 bg-card/50 p-6 md:p-8">
						<h2 className="text-2xl font-semibold tracking-tight">Frequently asked questions</h2>
						<div className="mt-6 space-y-5">
							{[
								{
									question: "Do I need an account for these tools?",
									answer: "No. Every tool in this category is free and opens without signing up.",
								},
								{
									question: "Do they work on a phone?",
									answer: "Most do. Large files need a computer, because your own device does the work.",
								},
							].map((faq) => (
								<div key={faq.question}>
									<h3 className="font-medium">{faq.question}</h3>
									<p className="text-muted-foreground mt-2">{faq.answer}</p>
								</div>
							))}
						</div>
					</div>
				</section>
			</div>
		</div>
	);
}
