/**
 * @file src/app/(content)/guide-page.tsx
 * @description Shared frame for the editorial pages in this folder: heading,
 * lead, sections and visible questions. In the texts, [words](/route) makes a
 * link and `code` makes inline code.
 */

import type { ReactNode } from "react";
import Link from "@/components/shared/AppLink";
import ToolLayout from "@/components/tools/shared/ToolLayout";

export interface GuideSection {
	heading: string;
	paragraphs?: string[];
	items?: string[];
	/** Text that follows the list. */
	after?: string[];
}

interface GuidePageProps {
	slug: string;
	name: string;
	lead: string;
	opening: string[];
	sections: GuideSection[];
	faqs: { question: string; answer: string }[];
}

function rich(text: string): ReactNode[] {
	return text.split(/(\[[^\]]+\]\([^)]+\)|`[^`]+`)/).map((part, index) => {
		const link = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
		if (link) return <Link key={index} href={link[2]} className="text-primary underline">{link[1]}</Link>;
		if (part.length > 2 && part.startsWith("`") && part.endsWith("`")) {
			return <code key={index} className="rounded-lg bg-muted px-1.5 py-0.5 text-sm break-words">{part.slice(1, -1)}</code>;
		}
		return part;
	});
}

function Paragraphs({ texts }: { texts: string[] }) {
	return texts.map((text) => <p key={text} className="mt-4 text-base leading-relaxed text-muted-foreground">{rich(text)}</p>);
}

export default function GuidePage({ slug, name, lead, opening, sections, faqs }: GuidePageProps) {
	return (
		<ToolLayout breadcrumbs={[]} tool={{ id: slug, name, description: lead, route: `/${slug}`, popular: false, category: "content" }}>
			<div className="mx-auto max-w-3xl px-4 py-6">
				<Paragraphs texts={opening} />
				{sections.map((section) => (
					<section key={section.heading}>
						<h2 className="mt-10 text-2xl font-semibold">{section.heading}</h2>
						<Paragraphs texts={section.paragraphs ?? []} />
						{section.items && (
							<ul className="mt-4 list-disc space-y-3 pl-6 text-base leading-relaxed text-muted-foreground">
								{section.items.map((item) => <li key={item}>{rich(item)}</li>)}
							</ul>
						)}
						<Paragraphs texts={section.after ?? []} />
					</section>
				))}
				<section>
					<h2 className="mt-10 text-2xl font-semibold">Questions</h2>
					{faqs.map((faq) => (
						<div key={faq.question}>
							<h3 className="mt-6 text-lg font-semibold">{faq.question}</h3>
							<p className="mt-2 text-base leading-relaxed text-muted-foreground">{rich(faq.answer)}</p>
						</div>
					))}
				</section>
			</div>
		</ToolLayout>
	);
}
