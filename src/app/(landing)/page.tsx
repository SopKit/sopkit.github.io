import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Sparkles } from "lucide-react";
import {
	HomePersonalToolboxClient,
	HomeSearchableDirectoryClient,
	HomeToolkitSearchHero,
} from "@/components/home/HomeToolkitClient";
import AdPlacement from "@/components/ads/AdPlacement";
import { HUB_CATEGORIES, POPULAR_TOOL_IDS } from "@/components/layout/site-nav";
import { CampusLoopSponsorCard } from "@/components/shared/CampusLoopSponsorCard";
import StructuredData from "@/components/shared/StructuredData";
import { SITE_CONFIG } from "@/constants/config";
import { generateMetadata as baseGenerateMetadata } from "@/lib/seo";
import { getAllToolsByCategory, getToolById, type Tool } from "@/lib/tools";
import { pageHref } from "@/seo/canonical";

export async function generateMetadata(): Promise<Metadata> {
	return baseGenerateMetadata({
		title: `Free Online Tools (${SITE_CONFIG.toolCountString}) — Private & Browser-Based`,
		description: `${SITE_CONFIG.toolCountString} free online tools for PDF, image, audio, developer code, and SEO. Most tools process files in your browser with most tools processing on-device. No signup required.`,
		path: "/",
	});
}

const FAQ_ITEMS: { question: string; answer: string }[] = [
	{
		question: `Is ${SITE_CONFIG.siteName} free to use?`,
		answer:
			"Yes. Every tool is free and works without an account or subscription. Practical browser limits depend only on your device memory and browser capabilities.",
	},
	{
		question: "Are my files uploaded?",
		answer:
			"Most tools process files locally inside your browser using Canvas, WebAssembly, and standard Web APIs. Tools that make network requests (such as DNS/HTTP checks) state this explicitly on the page.",
	},
	{
		question: "Who maintains these tools?",
		answer: `${SITE_CONFIG.siteName} is an independent project maintained by Shaswat Raj, with public source code on GitHub under the SopKit Non-Commercial License.`,
	},
	{
		question: "Can I use the tools on my phone?",
		answer:
			"Yes. Workspaces adapt across mobile, tablet, and desktop screens, with all core tools accessible via instant search.",
	},
	{
		question: "Can I embed a tool on my own site?",
		answer: `Yes. Supported tools offer embeddable iframe URLs at ${SITE_CONFIG.siteUrl}/embed-tool/?id=<tool-id>.`,
	},
];

function faqSchema() {
	return {
		"@context": "https://schema.org",
		"@type": "FAQPage",
		mainEntity: FAQ_ITEMS.map((item) => ({
			"@type": "Question",
			name: item.question,
			acceptedAnswer: { "@type": "Answer", text: item.answer },
		})),
	};
}

const CATEGORY_ACCENT_BY_KEY: Record<string, string> = {
	pdf: "var(--cat-coral)",
	image: "var(--cat-blue)",
	data: "var(--cat-acid)",
	developer: "var(--cat-lavender)",
	text: "var(--cat-yellow)",
	design: "var(--cat-pink)",
	files: "var(--cat-mint)",
	security: "var(--cat-cyan)",
	"privacy-tools": "var(--cat-cyan)",
	utilities: "var(--cat-orange)",
	calculators: "var(--cat-orange)",
	business: "var(--cat-orange)",
	social: "var(--cat-pink)",
	seo: "var(--cat-lavender)",
	audio: "var(--cat-blue)",
	generators: "var(--cat-yellow)",
	"ai-tools": "var(--cat-lavender)",
	extraction: "var(--cat-acid)",
	"exam-tools": "var(--cat-orange)",
	health: "var(--cat-mint)",
};

const HUB_ROUTE_RE = /^\/[a-z-]+-tools$/;

export default function LandingPage() {
	const popularTools: Tool[] = POPULAR_TOOL_IDS.map((id) => getToolById(id)).filter(
		(tool): tool is Tool => Boolean(tool),
	);

	const categoryCards = HUB_CATEGORIES.map((hub) => {
		const count = getAllToolsByCategory(hub.key).filter((t) => !HUB_ROUTE_RE.test(t.route)).length;
		return {
			key: hub.key,
			name: hub.name,
			href: hub.href,
			blurb: hub.blurb,
			count,
			accent: CATEGORY_ACCENT_BY_KEY[hub.key] || "var(--cat-yellow)",
		};
	}).filter((c) => c.count > 0);

	return (
		<>
			<StructuredData isHome />
			<script
				type="application/ld+json"
				dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema()) }}
			/>

			<div className="mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-8">
				{/* Compact Utility Hero */}
				<section className="rounded-2xl border border-border bg-card p-5 sm:p-8 space-y-6">
					<div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
						<div className="space-y-2 max-w-2xl">
							<h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-foreground leading-tight">
								One toolkit. Everything you need.
							</h1>
							<p className="text-base sm:text-lg text-muted-foreground leading-relaxed">
								Fast, practical browser tools for files, images, PDFs, data, code and everyday tasks.
							</p>
						</div>

						<div className="flex flex-wrap items-center gap-2 shrink-0">
							<span className="inline-flex items-center rounded-full border border-border bg-background px-3 py-1 text-xs font-semibold text-foreground">
								{SITE_CONFIG.toolCount} tools
							</span>
							<span className="inline-flex items-center rounded-full border border-border bg-background px-3 py-1 text-xs font-semibold text-foreground">
								Local-first processing
							</span>
						</div>
					</div>

					{/* Prominent Global Search & Drop-Any-File */}
					<HomeToolkitSearchHero
						popularSeeds={popularTools.map((t) => ({
							id: t.id,
							name: t.name,
							route: t.route,
							category: t.category,
							description: t.description,
						}))}
					/>

					{/* Popular Shortcuts */}
					{popularTools.length > 0 && (
						<div className="space-y-2">
							<div className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
								Popular Shortcuts
							</div>
							<div className="flex flex-wrap gap-2">
								{popularTools.slice(0, 10).map((tool) => (
									<Link
										key={tool.id}
										href={pageHref(tool.route)}
										className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm font-medium text-foreground hover:border-foreground/40 transition-colors"
									>
										<span>{tool.name}</span>
										<ArrowRight className="h-3.5 w-3.5 text-muted-foreground" />
									</Link>
								))}
							</div>
						</div>
					)}
				</section>

				{/* Favorites & Recently Used (rendered when local history exists) */}
				<HomePersonalToolboxClient />

				{/* Exclusive Sponsor Highlight */}
				<CampusLoopSponsorCard variant="banner" />

				{/* Category Discovery */}
				<section aria-labelledby="categories-heading" className="space-y-4">
					<div className="flex items-center justify-between">
						<h2 id="categories-heading" className="text-xl font-bold text-foreground inline-flex items-center gap-2">
							<Sparkles className="h-5 w-5 text-primary" />
							Browse by Category
						</h2>
						<Link
							href={pageHref("/tools")}
							className="text-sm font-semibold text-primary hover:underline inline-flex items-center gap-1"
						>
							All A–Z <ArrowRight className="h-3.5 w-3.5" />
						</Link>
					</div>

					<div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
						{categoryCards.map((cat) => (
							<Link
								key={cat.key}
								href={pageHref(cat.href)}
								className="group flex items-start gap-3 rounded-2xl border border-border bg-card p-4 hover:border-foreground/30 transition-all"
							>
								<span
									aria-hidden="true"
									className="mt-1 h-4 w-4 shrink-0 rounded-full border border-foreground/20"
									style={{ backgroundColor: cat.accent }}
								/>
								<div className="min-w-0 flex-1 space-y-1">
									<div className="flex items-center justify-between gap-2">
										<span className="text-base font-bold text-foreground group-hover:underline truncate">
											{cat.name}
										</span>
										<span className="shrink-0 rounded-full bg-muted px-2 py-0.5 text-xs font-medium text-muted-foreground">
											{cat.count}
										</span>
									</div>
									<p className="text-sm text-muted-foreground line-clamp-2">{cat.blurb}</p>
								</div>
							</Link>
						))}
					</div>
				</section>

				<AdPlacement placement="after-tool" category="home" slug="home" />

				{/* Searchable Complete Directory Preview */}
				<HomeSearchableDirectoryClient />

				{/* Compact FAQ */}
				<section aria-labelledby="home-faq-heading" className="rounded-2xl border border-border bg-card p-5 sm:p-6 space-y-4">
					<h2 id="home-faq-heading" className="text-lg font-bold text-foreground">
						Frequently Asked Questions
					</h2>
					<div className="grid grid-cols-1 md:grid-cols-2 gap-4">
						{FAQ_ITEMS.map((item) => (
							<div key={item.question} className="space-y-1">
								<h3 className="text-sm font-semibold text-foreground">{item.question}</h3>
								<p className="text-sm text-muted-foreground leading-relaxed">{item.answer}</p>
							</div>
						))}
					</div>
				</section>
			</div>
		</>
	);
}
