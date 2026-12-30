"use client";

import {
	AlertTriangle,
	CheckCircle2,
	Search,
	XCircle,
	Zap,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { ProblemNote, WaitNote } from "@/components/tools/shared/server-answer";
import { askServer } from "@/lib/server-api/client";
import { asProblem, type ServerProblem } from "@/lib/server-api/problem";
import { safeExternalHref } from "@/lib/safe-external-url";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

// Real audit: URL mode fetches page facts from the SopKit API inspector
// (GET /v1/net/meta, the same route SeoToolsSuite uses) and derives every
// check from the returned fields. Paste mode parses the supplied HTML
// locally with DOMParser and derives the same checks from the markup.
// The score is computed from the checks actually performed
// (good = 1, warning = 0.5, critical = 0) — nothing is hardcoded.

type Status = "good" | "warning" | "critical";

interface Check {
	title: string;
	desc: string;
	status: Status;
	value: string;
}

interface PageFacts {
	source: "api" | "paste";
	url: string;
	finalUrl?: string;
	status?: number;
	elapsedMs?: number;
	title: string;
	description: string;
	canonical: string;
	robots: string;
	ogTitle: string;
	ogDescription: string;
	ogImage: string;
	twitterCard: string;
	h1Count: number;
	h2Count: number;
	imageCount: number;
	imgsWithAlt: number;
	wordCount: number;
	// Paste-mode-only facts (undefined when the API cannot report them).
	viewport?: string;
	lang?: string;
	charset?: string;
	hasFavicon?: boolean;
	internalLinks?: number;
	externalLinks?: number;
	hasStructuredData?: boolean;
	hreflangCount?: number;
	hasDoctype?: boolean;
}

interface AuditData {
	url: string;
	source: "api" | "paste";
	score: number;
	issues: { critical: number; warning: number; passed: number };
	results: Check[];
}

function buildChecks(f: PageFacts): Check[] {
	const checks: Check[] = [];
	const add = (title: string, desc: string, status: Status, value: string) =>
		checks.push({ title, desc, status, value });

	const effectiveUrl = f.finalUrl || f.url;
	if (effectiveUrl) {
		let isHttps = false;
		try {
			isHttps = new URL(effectiveUrl).protocol === "https:";
		} catch {
			isHttps = false;
		}
		add(
			"SSL/HTTPS Check",
			"Page served over HTTPS.",
			isHttps ? "good" : "critical",
			effectiveUrl,
		);
	}
	if (typeof f.status === "number") {
		add(
			"HTTP Status",
			"Final response status after redirects.",
			f.status >= 200 && f.status < 300
				? "good"
				: f.status >= 300 && f.status < 400
					? "warning"
					: "critical",
			`HTTP ${f.status}${f.finalUrl && f.finalUrl !== f.url ? ` → ${f.finalUrl}` : ""}`,
		);
	}
	if (typeof f.elapsedMs === "number") {
		add(
			"Server Response Time",
			"Time for the inspector to fetch the page HTML.",
			f.elapsedMs < 1000 ? "good" : f.elapsedMs < 2500 ? "warning" : "critical",
			`${f.elapsedMs} ms`,
		);
	}

	const titleLen = f.title.trim().length;
	add(
		"Title Tag Analysis",
		"Present and roughly 30–60 characters.",
		titleLen === 0
			? "critical"
			: titleLen >= 30 && titleLen <= 60
				? "good"
				: "warning",
		titleLen === 0 ? "Missing" : `"${f.title}" (${titleLen} chars)`,
	);

	const descLen = f.description.trim().length;
	add(
		"Meta Description",
		"Present and roughly 120–160 characters.",
		descLen === 0
			? "warning"
			: descLen >= 120 && descLen <= 160
				? "good"
				: "warning",
		descLen === 0 ? "Missing" : `"${f.description}" (${descLen} chars)`,
	);

	add(
		"H1 Structure",
		"Exactly one H1 heading.",
		f.h1Count === 1 ? "good" : f.h1Count === 0 ? "critical" : "warning",
		`${f.h1Count} H1 heading(s)`,
	);
	add(
		"H2 Structure",
		"Subheadings break up the content.",
		f.h2Count >= 1 ? "good" : "warning",
		`${f.h2Count} H2 heading(s)`,
	);
	add(
		"Canonical URL",
		"Declares the preferred URL to prevent duplicate content.",
		f.canonical ? "good" : "warning",
		f.canonical || "Missing",
	);
	add(
		"Robots Meta",
		"Page is not blocked from indexing.",
		/noindex/i.test(f.robots) ? "critical" : "good",
		f.robots || "Not set (index, follow by default)",
	);
	add(
		"Open Graph Title",
		"og:title for social sharing.",
		f.ogTitle ? "good" : "warning",
		f.ogTitle || "Missing",
	);
	add(
		"Open Graph Description",
		"og:description for social sharing.",
		f.ogDescription ? "good" : "warning",
		f.ogDescription || "Missing",
	);
	add(
		"Open Graph Image",
		"og:image for social sharing previews.",
		f.ogImage ? "good" : "warning",
		f.ogImage || "Missing",
	);
	add(
		"Twitter Card",
		"twitter:card meta tag.",
		f.twitterCard ? "good" : "warning",
		f.twitterCard || "Missing",
	);
	add(
		"Image Alt Text",
		"Images carry descriptive alt attributes.",
		f.imageCount === 0 || f.imgsWithAlt === f.imageCount
			? "good"
			: f.imgsWithAlt / f.imageCount >= 0.8
				? "warning"
				: "critical",
		f.imageCount === 0
			? "No images on the page"
			: `${f.imgsWithAlt}/${f.imageCount} images have alt text`,
	);
	add(
		"Content Length",
		"Enough copy for search engines to understand the page.",
		f.wordCount >= 300 ? "good" : f.wordCount >= 100 ? "warning" : "critical",
		`~${f.wordCount} words`,
	);

	if (f.viewport !== undefined) {
		add(
			"Mobile Viewport",
			"Viewport meta tag for mobile rendering.",
			f.viewport ? "good" : "warning",
			f.viewport || "Missing",
		);
	}
	if (f.lang !== undefined) {
		add(
			"HTML Lang Attribute",
			"Declares the page language.",
			f.lang ? "good" : "warning",
			f.lang || "Missing",
		);
	}
	if (f.charset !== undefined) {
		add(
			"Character Encoding",
			"Charset declaration (UTF-8 expected).",
			/utf-8/i.test(f.charset) ? "good" : f.charset ? "warning" : "warning",
			f.charset || "Missing",
		);
	}
	if (f.hasFavicon !== undefined) {
		add(
			"Favicon Detection",
			"Brand icon declared in the head.",
			f.hasFavicon ? "good" : "warning",
			f.hasFavicon ? "Present" : "Missing",
		);
	}
	if (f.internalLinks !== undefined && f.externalLinks !== undefined) {
		add(
			"Internal Links",
			"Links to other pages on the same site.",
			f.internalLinks > 0 ? "good" : "warning",
			`${f.internalLinks} internal link(s)`,
		);
		add(
			"External Links",
			"Outbound links to other sites.",
			"good",
			`${f.externalLinks} external link(s)`,
		);
	}
	if (f.hasStructuredData !== undefined) {
		add(
			"Structured Data",
			"JSON-LD schema markup present.",
			f.hasStructuredData ? "good" : "warning",
			f.hasStructuredData ? "JSON-LD found" : "No JSON-LD found",
		);
	}
	if (f.hreflangCount !== undefined) {
		add(
			"Hreflang Tags",
			"International targeting annotations.",
			f.hreflangCount > 0 ? "good" : "warning",
			f.hreflangCount > 0
				? `${f.hreflangCount} hreflang link(s)`
				: "None (only needed for multilingual sites)",
		);
	}
	if (f.hasDoctype !== undefined) {
		add(
			"Doctype Declaration",
			"HTML5 doctype at the top of the document.",
			f.hasDoctype ? "good" : "warning",
			f.hasDoctype ? "<!DOCTYPE html>" : "Missing",
		);
	}
	return checks;
}

function auditFromFacts(facts: PageFacts): AuditData {
	const results = buildChecks(facts);
	const points = results.reduce(
		(sum, c) => sum + (c.status === "good" ? 1 : c.status === "warning" ? 0.5 : 0),
		0,
	);
	return {
		url: facts.finalUrl || facts.url || "Pasted HTML",
		source: facts.source,
		score: results.length ? Math.round((points / results.length) * 100) : 0,
		issues: {
			critical: results.filter((c) => c.status === "critical").length,
			warning: results.filter((c) => c.status === "warning").length,
			passed: results.filter((c) => c.status === "good").length,
		},
		results,
	};
}

function reportText(audit: AuditData, markdown: boolean): string {
	const lines: string[] = [];
	if (markdown) {
		lines.push(`# SEO Audit — ${audit.url}`, "");
		lines.push(
			`**Score:** ${audit.score}/100 · **Critical:** ${audit.issues.critical} · **Warnings:** ${audit.issues.warning} · **Passed:** ${audit.issues.passed}`,
			"",
			`| Check | Status | Value |`,
			`| --- | --- | --- |`,
		);
		for (const c of audit.results) {
			lines.push(
				`| ${c.title} | ${c.status} | ${c.value.replace(/\|/g, "\\|")} |`,
			);
		}
	} else {
		lines.push(`SEO Audit — ${audit.url}`);
		lines.push(
			`Score: ${audit.score}/100 · Critical: ${audit.issues.critical} · Warnings: ${audit.issues.warning} · Passed: ${audit.issues.passed}`,
			"",
		);
		for (const c of audit.results) {
			lines.push(`[${c.status.toUpperCase()}] ${c.title}: ${c.value}`);
		}
	}
	lines.push(
		"",
		audit.source === "api"
			? "Source: SopKit API page inspector (/v1/net/meta)."
			: "Source: pasted HTML analyzed locally in the browser.",
	);
	return lines.join("\n");
}

/** Parse pasted markup locally into the same fact shape the API returns. */
function factsFromHtml(html: string, pageUrl: string): PageFacts {
	const doc = new DOMParser().parseFromString(html, "text/html");
	const meta = (selector: string) =>
		doc.querySelector(selector)?.getAttribute("content")?.trim() ?? "";
	const imgs = Array.from(doc.querySelectorAll("img"));
	const base = pageUrl.trim();
	let baseHost = "";
	try {
		baseHost = base ? new URL(base).hostname : "";
	} catch {
		baseHost = "";
	}
	let internalLinks = 0;
	let externalLinks = 0;
	for (const a of Array.from(doc.querySelectorAll("a[href]"))) {
		const href = a.getAttribute("href") ?? "";
		if (!href || href.startsWith("#") || /^(mailto|tel|javascript):/i.test(href)) continue;
		try {
			const resolved = new URL(href, base || "https://example.invalid/");
			if (!baseHost || resolved.hostname === baseHost) internalLinks++;
			else externalLinks++;
		} catch {
			// Unparsable href — not counted either way.
		}
	}
	const text = (doc.body?.textContent ?? "").replace(/\s+/g, " ").trim();
	return {
		source: "paste",
		url: base,
		title: doc.title?.trim() ?? "",
		description: meta('meta[name="description" i]'),
		canonical:
			doc.querySelector('link[rel="canonical" i]')?.getAttribute("href")?.trim() ?? "",
		robots: meta('meta[name="robots" i]'),
		ogTitle: meta('meta[property="og:title" i]'),
		ogDescription: meta('meta[property="og:description" i]'),
		ogImage: meta('meta[property="og:image" i]'),
		twitterCard: meta('meta[name="twitter:card" i]'),
		h1Count: doc.querySelectorAll("h1").length,
		h2Count: doc.querySelectorAll("h2").length,
		imageCount: imgs.length,
		imgsWithAlt: imgs.filter((img) => (img.getAttribute("alt") ?? "").trim()).length,
		wordCount: text ? text.split(/\s+/).filter(Boolean).length : 0,
		viewport: meta('meta[name="viewport" i]'),
		lang: doc.documentElement.getAttribute("lang")?.trim() ?? "",
		charset:
			doc.querySelector("meta[charset]")?.getAttribute("charset")?.trim() ??
			meta('meta[http-equiv="content-type" i]'),
		hasFavicon: Boolean(doc.querySelector('link[rel*="icon" i]')),
		internalLinks,
		externalLinks,
		hasStructuredData: Boolean(
			doc.querySelector('script[type="application/ld+json" i]'),
		),
		hreflangCount: doc.querySelectorAll('link[rel="alternate" i][hreflang]').length,
		hasDoctype: /^\s*<!doctype\s+html/i.test(html),
	};
}

const CHECK_DESCRIPTIONS = [
	"SSL/HTTPS and HTTP status",
	"Server response time",
	"Title tag length",
	"Meta description length",
	"H1 / H2 heading structure",
	"Canonical URL",
	"Robots meta (noindex)",
	"Open Graph title, description & image",
	"Twitter card tag",
	"Image alt-text coverage",
	"Content word count",
	"Plus, in paste-HTML mode: viewport, lang, charset, favicon, internal/external links, JSON-LD, hreflang, doctype",
];

const WAIT_STEPS = [
	[0, "Our server is opening the page."],
	[4, "The page is slow. Our server waits 12 seconds at each address."],
] as const;

export default function SeoToolkit() {
	const [url, setUrl] = useState("");
	const [pastedHtml, setPastedHtml] = useState("");
	const [isAnalyzing, setIsAnalyzing] = useState(false);
	const [auditData, setAuditData] = useState<AuditData | null>(null);
	const [problem, setProblem] = useState<ServerProblem | null>(null);
	const request = useRef<AbortController | null>(null);
	useEffect(() => () => request.current?.abort(), []);

	const handleAnalyze = async (e: React.FormEvent) => {
		e.preventDefault();
		const target = url.trim();
		if (!target) {
			toast.error("Please enter a URL");
			return;
		}
		let parsed: URL;
		try {
			parsed = new URL(/^https?:\/\//i.test(target) ? target : `https://${target}`);
		} catch {
			toast.error("That does not look like a valid URL");
			return;
		}
		request.current?.abort();
		const controller = new AbortController();
		request.current = controller;
		setIsAnalyzing(true);
		setProblem(null);
		try {
			const data = await askServer<{
				finalUrl?: string;
				status?: number;
				elapsedMs?: number;
				title?: string;
				description?: string;
				canonical?: string;
				robots?: string;
				ogTitle?: string;
				ogDescription?: string;
				ogImage?: string;
				twitterCard?: string;
				h1Count?: number;
				h2Count?: number;
				imageCount?: number;
				imgsWithAlt?: number;
				wordCount?: number;
			}>({ path: `/v1/net/meta?url=${encodeURIComponent(parsed.href)}`, kind: "net", target: parsed.host, signal: controller.signal });
			setAuditData(
				auditFromFacts({
					source: "api",
					url: parsed.href,
					finalUrl: data.finalUrl,
					status: data.status,
					elapsedMs: data.elapsedMs,
					title: data.title ?? "",
					description: data.description ?? "",
					canonical: data.canonical ?? "",
					robots: data.robots ?? "",
					ogTitle: data.ogTitle ?? "",
					ogDescription: data.ogDescription ?? "",
					ogImage: data.ogImage ?? "",
					twitterCard: data.twitterCard ?? "",
					h1Count: data.h1Count ?? 0,
					h2Count: data.h2Count ?? 0,
					imageCount: data.imageCount ?? 0,
					imgsWithAlt: data.imgsWithAlt ?? 0,
					wordCount: data.wordCount ?? 0,
				}),
			);
		} catch (err) {
			if (!controller.signal.aborted) setProblem(asProblem(err));
		} finally {
			if (request.current === controller) setIsAnalyzing(false);
		}
	};

	const handlePasteAnalyze = () => {
		if (!pastedHtml.trim()) {
			toast.error("Paste some HTML first");
			return;
		}
		setProblem(null);
		setAuditData(auditFromFacts(factsFromHtml(pastedHtml, url)));
	};

	const copyReport = async (markdown: boolean) => {
		if (!auditData) return;
		try {
			await navigator.clipboard.writeText(reportText(auditData, markdown));
			toast.success(markdown ? "Markdown report copied" : "Report copied");
		} catch {
			toast.error("Copy failed — your browser blocked clipboard access");
		}
	};

	if (auditData) {
		const safeAuditHref = safeExternalHref(auditData.url);
		return (
			<div className="container mx-auto px-4 py-12">
				<Button variant="ghost" className="mb-8" onClick={() => setAuditData(null)}>
					← Scan another site
				</Button>

				<Card className="p-8 mb-8 bg-card border-none shadow-sm">
					<div className="flex flex-col md:flex-row items-center gap-8">
						<div className="relative w-32 h-32 flex items-center justify-center">
							<svg className="w-full h-full transform -rotate-90" aria-hidden="true">
								<circle
									cx="64"
									cy="64"
									r="56"
									stroke="currentColor"
									strokeWidth="8"
									fill="transparent"
									className="text-muted/20"
								/>
								<circle
									cx="64"
									cy="64"
									r="56"
									stroke="currentColor"
									strokeWidth="8"
									fill="transparent"
									strokeDasharray={2 * Math.PI * 56}
									strokeDashoffset={2 * Math.PI * 56 * (1 - auditData.score / 100)}
									className="text-emerald-500 transition-all duration-1000 ease-out"
								/>
							</svg>
							<div className="absolute flex flex-col items-center">
								<span className="text-4xl font-bold">{auditData.score}</span>
								<span className="text-xs text-muted-foreground">/ 100</span>
							</div>
						</div>
						<div className="flex-1 text-center md:text-left">
							<h2 className="text-2xl font-bold mb-2">SEO Audit Complete</h2>
							{safeAuditHref ? (
								<a
									href={safeAuditHref}
									target="_blank"
									rel="noopener noreferrer"
									className="text-sm text-muted-foreground hover:underline mb-4 block"
								>
									{auditData.url} ↗
								</a>
							) : (
								<span className="text-sm text-muted-foreground mb-4 block">
									{auditData.url}
								</span>
							)}
							<p className="text-muted-foreground mb-4">
								{auditData.issues.critical} critical issue(s),{" "}
								{auditData.issues.warning} warning(s) across{" "}
								{auditData.results.length} checks{" "}
								{auditData.source === "api"
									? "run against the live page via the SopKit inspector."
									: "run locally on the HTML you pasted."}
							</p>
							<div className="flex gap-4 justify-center md:justify-start">
								<span className="flex items-center gap-2 text-sm">
									{auditData.issues.critical} Critical
								</span>
								<span className="flex items-center gap-2 text-sm">
									{auditData.issues.warning} Warning
								</span>
								<span className="flex items-center gap-2 text-sm">
									{auditData.issues.passed} Good
								</span>
							</div>
						</div>
						<div className="flex gap-2">
							<Button variant="outline" onClick={() => copyReport(false)}>
								Copy
							</Button>
							<Button variant="outline" onClick={() => copyReport(true)}>
								Markdown
							</Button>
						</div>
					</div>
				</Card>

				<h3 className="text-xl font-bold mb-6">Detailed Analysis</h3>
				<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
					{auditData.results.map((check) => (
						<Card
							key={check.title}
							className="p-6 border hover:shadow-md transition-shadow relative overflow-hidden"
						>
							<div className="absolute top-4 right-4">
								{check.status === "good" && (
									<CheckCircle2 className="w-5 h-5 text-emerald-500" />
								)}
								{check.status === "warning" && (
									<AlertTriangle className="w-5 h-5 text-amber-500" />
								)}
								{check.status === "critical" && (
									<XCircle className="w-5 h-5 text-red-500" />
								)}
							</div>
							<h4 className="font-semibold mb-2 pr-8">{check.title}</h4>
							<p className="text-sm text-muted-foreground mb-4">{check.desc}</p>
							<div className="mt-4 p-3 bg-muted/50 border border-border/50 text-sm break-words">
								{check.value}
							</div>
						</Card>
					))}
				</div>
			</div>
		);
	}

	return (
		<div className="max-w-4xl mx-auto space-y-6">
			<div className="text-center max-w-2xl mx-auto space-y-4">
				<form onSubmit={handleAnalyze} className="relative max-w-xl mx-auto">
					<div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
						<Search className="h-5 w-5 text-muted-foreground" />
					</div>
					<Input
						type="text"
						inputMode="url"
						placeholder="Enter website URL..."
						className="pl-11 pr-32 h-14 text-lg shadow-sm border-2 focus-visible:ring-offset-0 focus-visible:border-orange-500"
						value={url}
						onChange={(e) => setUrl(e.target.value)}
						required
						aria-label="Website URL to audit"
					/>
					<div className="absolute inset-y-2 right-2">
						<Button
							type="submit"
							size="lg"
							className="h-full bg-orange-500 hover:bg-orange-600 text-white"
							disabled={isAnalyzing}
						>
							{isAnalyzing ? "Scanning..." : "Scan Free"}
						</Button>
					</div>
				</form>
				<p className="text-xs text-muted-foreground">
					The URL is fetched by the SopKit page inspector and checked against
					the real markup it returns.
				</p>
				<WaitNote isWaiting={isAnalyzing} steps={WAIT_STEPS} />
				{problem && <ProblemNote problem={problem}>You can also paste the HTML of the page below. That is read in your browser.</ProblemNote>}
			</div>

			<Card className="p-6 space-y-3">
				<h3 className="font-semibold">Or paste page HTML</h3>
				<p className="text-sm text-muted-foreground">
					Analyzed locally in your browser — nothing is uploaded. If you also
					entered the page URL above, internal vs external links are split by
					that domain.
				</p>
				<Textarea
					value={pastedHtml}
					onChange={(e) => setPastedHtml(e.target.value)}
					placeholder="<!DOCTYPE html><html>…</html>"
					className="min-h-[160px] font-mono text-xs"
					aria-label="Paste page HTML to audit"
				/>
				<Button type="button" variant="outline" onClick={handlePasteAnalyze}>
					Audit Pasted HTML
				</Button>
			</Card>

			<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
				{CHECK_DESCRIPTIONS.map((desc) => (
					<Card key={desc} className="p-6 border border-border/50 shadow-sm">
						<Zap className="w-5 h-5 text-orange-500 mb-3" />
						<p className="text-sm text-muted-foreground">{desc}</p>
					</Card>
				))}
			</div>
		</div>
	);
}
