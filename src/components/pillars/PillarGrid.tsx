/**
 * @file src/components/pillars/PillarGrid.tsx
 * @description Grouped tool cards that open the /exam-tools, /image-tools and
 * /pdf-tools pages.
 */

import type { LucideIcon } from "lucide-react";

import Link from "@/components/shared/AppLink";
import { Card, CardContent } from "@/components/ui/card";
import { pageHref } from "@/seo/canonical";

export interface PillarTool {
	name: string;
	icon: LucideIcon;
	href: string;
	desc: string;
}

export interface PillarGroup {
	title: string;
	description: string;
	tools: PillarTool[];
}

export function PillarGrid({ groups }: { groups: PillarGroup[] }) {
	return (
		<div className="grid grid-cols-1 gap-12">
			{groups.map((group) => (
				<div key={group.title} className="space-y-6">
					<div className="space-y-2">
						<h2 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">{group.title}</h2>
						<p className="text-sm leading-relaxed text-muted-foreground sm:text-base">{group.description}</p>
					</div>
					<div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
						{group.tools.map((tool) => (
							<Link key={tool.href} href={pageHref(tool.href)} className="group no-underline">
								<Card className="h-full border border-border bg-card transition-colors hover:border-primary/50">
									<CardContent className="flex gap-4 p-5">
										<tool.icon aria-hidden="true" className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
										<div className="min-w-0">
											<h3 className="mb-1 text-base font-semibold text-foreground transition-colors group-hover:text-primary">{tool.name}</h3>
											<p className="text-sm leading-relaxed text-muted-foreground">{tool.desc}</p>
										</div>
									</CardContent>
								</Card>
							</Link>
						))}
					</div>
				</div>
			))}
		</div>
	);
}

/** Short notes below the cards: things worth knowing before picking a tool. */
export function PillarNotes({ title, notes }: { title: string; notes: { title: string; text: string }[] }) {
	return (
		<section className="space-y-6">
			<h2 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">{title}</h2>
			<div className="grid grid-cols-1 gap-4 md:grid-cols-3">
				{notes.map((note) => (
					<div key={note.title} className="space-y-2 rounded-xl border border-border bg-card p-5">
						<h3 className="text-base font-semibold text-foreground">{note.title}</h3>
						<p className="text-sm leading-relaxed text-muted-foreground">{note.text}</p>
					</div>
				))}
			</div>
		</section>
	);
}
