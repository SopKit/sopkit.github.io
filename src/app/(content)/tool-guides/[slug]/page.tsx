import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getAllCategories, getCategoryBySlug } from "@/lib/tools";
import ToolCategoryGuidePage from "@/components/content/ToolCategoryGuidePage";
import { constructPageMetadata } from "@/seo/metadata";

interface ToolCategoryPageProps {
	params: Promise<{ slug: string }>;
}

/** Names as many tools as fit, so that the text always matches the list on the page. */
function describe(category: string, names: string[]) {
	const text = (count: number) => `What is in ${category}, with a line on what each page does: ${names.slice(0, count).join(", ")}${count < names.length ? " and more" : ""}.`;
	if (!names.length) return `${category} on SopKit: posts about exam photos, PDF and image limits, grades, loans, savings and other everyday questions.`;
	let count = 1;
	while (count < names.length && text(count + 1).length <= 158) count++;
	return text(count);
}

export async function generateStaticParams() {
	return getAllCategories().map((category) => ({ slug: category.slug }));
}

export async function generateMetadata({ params }: ToolCategoryPageProps): Promise<Metadata> {
	const { slug } = await params;
	const category = getCategoryBySlug(slug);
	if (!category) {
		return {
			title: "Category Not Found | SopKit",
			description: "The requested tool category does not exist.",
		};
	}

	return constructPageMetadata({
		title: `${category.name}: Guide and Full List`,
		description: describe(category.name, category.tools.map((tool) => tool.name).filter((name) => name !== category.name)),
		pathname: `/tool-guides/${category.slug}`,
	});
}

export default async function ToolCategoryPage({ params }: ToolCategoryPageProps) {
	const { slug } = await params;
	const category = getCategoryBySlug(slug);
	if (!category) return notFound();

	const relatedCategories = getAllCategories().filter((cat) => cat.slug !== category.slug);

	return <ToolCategoryGuidePage category={category} relatedCategories={relatedCategories} />;
}
