import Link from "@/components/shared/AppLink";
import type { CollectionLink } from "@/data/collections";
import { pageHref } from "@/seo/canonical";

interface CollectionLinksProps {
	id: string;
	heading: string;
	links: readonly CollectionLink[];
	/** Hide the one-line descriptions where space is tight. */
	compact?: boolean;
}

/** Server-rendered list of collection and guide links. */
export default function CollectionLinks({ id, heading, links, compact = false }: CollectionLinksProps) {
	if (links.length === 0) return null;
	return (
		<section aria-labelledby={id} className="space-y-3">
			<h2 id={id} className={compact ? "text-base sm:text-lg font-bold tracking-tight text-foreground" : "text-xl font-bold text-foreground"}>
				{heading}
			</h2>
			<ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-6">
				{links.map((link) => (
					<li key={link.href} className="border-b border-border/60">
						<Link href={pageHref(link.href)} className="group block py-3">
							<span className="text-sm font-semibold text-foreground group-hover:text-primary group-hover:underline underline-offset-4">
								{link.title}
							</span>
							{!compact && <span className="block text-sm text-muted-foreground">{link.blurb}</span>}
						</Link>
					</li>
				))}
			</ul>
		</section>
	);
}
